const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Basic load", () => {
  test(
    "should load the app and show form panel by default",
    async ({ page }) => {
      await page.goto(targetUrl);
      // Accept either /en or /fr - middleware may have a stored preference
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel (client-side rendered)
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify form panel is open by default
      const formElement = page.locator("form").first();
      await expect(formElement).toBeVisible();

      // Verify preview is rendered
      const preview = page.locator(".preview").first();
      await expect(preview).toBeAttached();

      // Verify we have multiple input fields in the form
      const inputsCount = await page.locator("form input").count();
      expect(inputsCount).toBeGreaterThanOrEqual(5);
    },
    { timeout: 60_000 },
  );
});
