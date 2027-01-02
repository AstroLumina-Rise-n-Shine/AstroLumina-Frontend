import { test, expect } from "@playwright/test";

// Dodo Payments overlay checkout: the frontend creates a checkout session via
// PaymentAPI (/create-checkout) and opens the Dodo overlay SDK. This spec
// verifies the session-creation contract and that the overlay attempt does
// not crash the page. The overlay itself talks to Dodo's hosted checkout,
// which is stubbed here.
test.describe("Dodo payments checkout", () => {
  test("creates a checkout session and opens the overlay", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    let createCheckoutBody: Record<string, unknown> | null = null;
    await page.route("**/create-checkout", async (route) => {
      createCheckoutBody = route.request().postDataJSON() as Record<
        string,
        unknown
      >;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          sessionId: "cks_e2e",
          checkoutUrl: "https://test.checkout.dodopayments.com/session/cks_e2e",
        }),
      });
    });

    // Stub the hosted checkout page the overlay SDK would load.
    await page.route("https://test.checkout.dodopayments.com/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><html><body>checkout</body></html>",
      }),
    );

    await page.goto("/produse/ghidul-lui-saturn-in-berbec");
    await page.fill("#checkout-email", "test@example.com");
    await page.getByRole("button", { name: "Continuă către plată" }).click();
    await page.getByRole("button", { name: "Continuă la plată" }).click();

    await expect
      .poll(() => createCheckoutBody)
      .not.toBeNull();
    expect(createCheckoutBody).toMatchObject({
      product: "ghid-saturn-in-berbec",
      customerEmail: "test@example.com",
    });
    expect(String(createCheckoutBody?.["returnUrl"])).toContain(
      "/produse/ghidul-lui-saturn-in-berbec",
    );
    expect(errors).toEqual([]);
  });
});
