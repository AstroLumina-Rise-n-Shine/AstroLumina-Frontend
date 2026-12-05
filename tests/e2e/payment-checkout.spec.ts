import { test, expect } from "@playwright/test";

// The real Revolut embed script clears its `target` element on mount
// (`target.innerHTML = ""`), so anything React renders inside that element is
// destroyed behind React's back. Stub the loader with a script that does the
// same thing to keep this regression deterministic and offline.
const revolutVersionScript = `window.__REV_PAY_VERSION__ = "e2e";`;

const revolutEmbedScript = `
window.RevolutCheckout = function () {};
window.RevolutCheckout.embeddedCheckout = function (options) {
  options.target.innerHTML = "";
  var frame = document.createElement("div");
  frame.textContent = "revolut-embedded-checkout";
  options.target.appendChild(frame);
  return {
    destroy: function () {
      options.target.innerHTML = "";
    },
  };
};
`;

test.describe("Revolut embedded checkout", () => {
  test("mounts without corrupting the React-managed DOM", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        /removeChild|onClick.*function/i.test(message.text())
      ) {
        errors.push(message.text());
      }
    });

    await page.route("https://sandbox-merchant.revolut.com/version.js*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: revolutVersionScript,
      }),
    );
    await page.route("https://sandbox-merchant.revolut.com/embed.js*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: revolutEmbedScript,
      }),
    );
    await page.route("**/create-order", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ token: "e2e-order-token" }),
      }),
    );

    await page.goto("/produse/ghidul-lui-saturn-in-berbec");
    await page.fill("#checkout-email", "test@example.com");
    await page.getByRole("button", { name: "Continuă către plată" }).click();

    await expect(page.getByText(/Se initializează plata/)).toBeHidden();
    await expect(page.getByText("revolut-embedded-checkout")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
