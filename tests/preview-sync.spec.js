const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Preview sync", () => {
  test(
    "should update preview when form fields change",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill in personal information fields using [name="..."] selectors
      await page.locator('[name="name"]').fill("John Doe");

      await page.locator('[name="email"]').fill("john@example.com");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the name appears somewhere in the preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("John Doe");

      // Verify email in preview
      expect(previewContent).toContain("john@example.com");

      // Also verify localStorage was updated
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      expect(storedData).toBeDefined();

      // Verify the stored data contains our values
      const parsed = JSON.parse(storedData);
      expect(parsed.name).toBe("John Doe");
    },
    { timeout: 60_000 },
  );
});
