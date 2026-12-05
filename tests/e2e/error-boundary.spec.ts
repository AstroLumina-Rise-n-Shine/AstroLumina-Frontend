import { test, expect } from "@playwright/test";

test("error boundary reload button performs a real page reload", async ({
  page,
}) => {
  // Force a render error so the global Sentry error boundary renders its
  // fallback without depending on a real application bug.
  await page.route("**/src/App.tsx*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: `export default function App() { throw new Error("e2e render failure"); }`,
    }),
  );

  await page.goto("/");

  const reloadButton = page.getByRole("button", {
    name: "Reîncarcă pagina",
  });
  await expect(reloadButton).toBeVisible();

  await page.evaluate(() => {
    (window as Window & { __beforeReload?: boolean }).__beforeReload = true;
  });

  await Promise.all([page.waitForEvent("load"), reloadButton.click()]);

  await expect(reloadButton).toBeVisible();
  expect(
    await page.evaluate(
      () => (window as Window & { __beforeReload?: boolean }).__beforeReload,
    ),
  ).toBeUndefined();
});
