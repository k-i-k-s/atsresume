const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Reset/Clear resume", () => {
  test(
    "should reset resume to defaults when language is switched",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill form with custom data
      await page.locator('[name="name"]').fill("Custom Name");
      await page.locator('[name="email"]').fill("custom@example.com");
      await page
        .getByRole("textbox", { name: "Job Title" })
        .nth(0)
        .fill("Custom Position");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Switch language (triggers reset to the target locale's defaults)
      const currentLocale = page.url().includes("/fr") ? "en" : "fr";
      await page
        .locator('select[aria-label*="Lang"]')
        .first()
        .selectOption({ value: currentLocale });

      // Wait for URL update and form re-render (client-side navigation, not a full reload)
      await page.waitForURL(new RegExp(`/${currentLocale}`));
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      await expect(page.locator('[name="name"]')).toBeVisible({
        timeout: 10_000,
      });

      // Verify form fields are reset to defaults
      const storedData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data) : null;
      });

      expect(storedData).not.toBeNull();
      expect(storedData.name).not.toBe("Custom Name");

      // The name should be the default, not our custom value
      // (depends on locale, so we just verify it's different from custom)
      const resetName = await page.locator('[name="name"]').inputValue();
      expect(resetName).not.toBe("Custom Name");
    },
    { timeout: 60_000 },
  );

  test(
    "should verify localStorage contains default values after reset",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill form with custom data
      await page.locator('[name="name"]').fill("Custom Name");
      await page.locator('[name="email"]').fill("custom@example.com");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Switch language to trigger reset (resets data to target locale defaults)
      const currentLocale = page.url().includes("/fr") ? "en" : "fr";
      await page
        .locator('select[aria-label*="Lang"]')
        .first()
        .selectOption({ value: currentLocale });

      // Wait for URL update and form re-render (client-side navigation, not a full reload)
      await page.waitForURL(new RegExp(`/${currentLocale}`));
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      await expect(page.locator('[name="name"]')).toBeVisible({
        timeout: 10_000,
      });

      // Verify localStorage contains default values (not custom data)
      const storedData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data) : null;
      });

      expect(storedData).not.toBeNull();

      // Email should be reset to default, not custom value
      expect(storedData.email).not.toBe("custom@example.com");
    },
    { timeout: 60_000 },
  );

  test(
    "should verify form fields are cleared after language switch",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill form with custom data
      await page.locator('[name="name"]').fill("Custom Name");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Switch language to trigger reset (resets data to target locale defaults)
      const currentLocale = page.url().includes("/fr") ? "en" : "fr";
      await page
        .locator('select[aria-label*="Lang"]')
        .first()
        .selectOption({ value: currentLocale });

      // Wait for URL update and form re-render (client-side navigation, not a full reload)
      await page.waitForURL(new RegExp(`/${currentLocale}`));
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      await expect(page.locator('[name="name"]')).toBeVisible({
        timeout: 10_000,
      });

      // Verify form fields are reset
      const nameValue = await page.locator('[name="name"]').inputValue();

      // Should contain default resume data, not custom value
      expect(nameValue).not.toBe("Custom Name");
    },
    { timeout: 60_000 },
  );
});
