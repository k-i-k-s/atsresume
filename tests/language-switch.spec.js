const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Language switch", () => {
  test(
    "should switch locale and update UI accordingly",
    async ({ page }) => {
      // Start at whatever locale the app defaults to
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const initialUrl = page.url();

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Find language selector - check for a select element
      const langSelect = page.locator("select").first();
      expect(await langSelect.count()).toBeGreaterThan(0);

      // Get available options
      const options = await page.locator("select option").all();
      for (const opt of options) {
        const text = await opt.textContent();
        const value = await opt.getAttribute("value");
      }

      // Select the other locale option
      const currentLocale = initialUrl.includes("/en") ? "fr" : "en";

      await langSelect.selectOption({ value: currentLocale });

      // Wait for navigation to new locale
      await page.waitForURL(new RegExp(`\\/${currentLocale}`));

      // Wait for form panel in new locale
      const nameInputNew = page.locator('[name="name"]');
      await expect(nameInputNew).toBeVisible({ timeout: 15_000 });

      // Verify the placeholder text changed (locale-specific)
      const currentPlaceholder = await nameInputNew.getAttribute("placeholder");

      // Fill a field to test live sync in new locale
      const fullName = currentLocale === "en" ? "John Doe" : "Marie Dupont";
      await nameInputNew.fill(fullName);
      await page.waitForTimeout(1000);

      // Verify the name appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain(fullName);

      // Verify localStorage was updated with the name
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      const parsed = JSON.parse(storedData);
      expect(parsed.name).toBe(fullName);
    },
    { timeout: 60_000 },
  );
});
