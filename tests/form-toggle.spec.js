const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Form toggle", () => {
  test(
    "should open and close form panel via toggle button",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel and zustand store to initialize
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(2000);

      const formPanel = page.locator("form").first();
      const toggleBtn = page.locator(
        "button.exclude-print.fixed.bottom-5.left-10",
      );

      // Verify form is open by default
      await expect(formPanel).toBeVisible();

      // Click toggle to close
      await toggleBtn.click();
      await page.waitForTimeout(1500);

      // Verify form is hidden
      await expect(formPanel).not.toBeVisible();

      // Click toggle to reopen
      await toggleBtn.click();
      await page.waitForTimeout(1500);

      // Verify form is visible again
      await expect(formPanel).toBeVisible();
    },
    { timeout: 60_000 },
  );
});
