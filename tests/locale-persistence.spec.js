const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Locale persistence", () => {
  test(
    "should store and restore locale preference after page refresh",
    async ({ page }) => {
      // Start on English
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Switch to French locale
      const languageSelector = page.locator("select").first();
      await expect(languageSelector).toBeVisible();

      await languageSelector.selectOption({ value: "fr" });

      // Wait for URL to update (client-side navigation)
      await page.waitForURL(/\/fr/);
      await page.waitForLoadState("networkidle");

      // Locale preference persists in the URL path, not localStorage
      expect(page.url()).toContain("/fr");

      // Verify UI shows French (the selector reflects the active locale)
      expect(await languageSelector.inputValue()).toBe("fr");
      const emailPlaceholder = await page
        .locator('[name="email"]')
        .getAttribute("placeholder");
      expect(emailPlaceholder).toBeTruthy();

      // Refresh the page
      await page.reload();
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Verify URL stays /fr after refresh
      expect(page.url()).toContain("/fr");

      // Verify UI is still in French
      const languageSelectorAfter = page.locator("select").first();
      await expect(languageSelectorAfter).toBeVisible({ timeout: 15_000 });
      expect(await languageSelectorAfter.inputValue()).toBe("fr");
    },
    { timeout: 60_000 },
  );

  test(
    "should persist locale preference in the URL",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Switch to French locale
      const languageSelector = page.locator("select").first();
      await expect(languageSelector).toBeVisible();

      await languageSelector.selectOption({ value: "fr" });

      // Wait for URL to update (client-side navigation)
      await page.waitForURL(/\/fr/);
      await page.waitForLoadState("networkidle");

      // Locale preference persists in the URL path
      expect(page.url()).toContain("/fr");

      // The switch also rewrites the resume data store with target-locale defaults
      const storedResumeData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data) : null;
      });
      expect(storedResumeData).not.toBeNull();
    },
    { timeout: 60_000 },
  );

  test(
    "should restore locale when navigating between routes",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Switch to French locale
      const languageSelector = page.locator("select").first();
      await expect(languageSelector).toBeVisible();

      await languageSelector.selectOption({ value: "fr" });

      // Wait for URL to update
      await page.waitForURL(/\/fr/);
      await page.waitForLoadState("networkidle");

      expect(page.url()).toContain("/fr");
      expect(await languageSelector.inputValue()).toBe("fr");

      // Navigate back to English route directly
      await page.goto(targetUrl + "/en");
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Verify URL is /en and UI shows English
      expect(page.url()).toContain("/en");
      const englishSelector = page.locator("select").first();
      await expect(englishSelector).toBeVisible({ timeout: 15_000 });
      expect(await englishSelector.inputValue()).toBe("en");

      // Switch back to French
      await englishSelector.selectOption({ value: "fr" });

      // Wait for URL to update
      await page.waitForURL(/\/fr/);
      await page.waitForLoadState("networkidle");

      // Verify locale preference is persisted in the URL path
      expect(page.url()).toContain("/fr");
      expect(await englishSelector.inputValue()).toBe("fr");
    },
    { timeout: 60_000 },
  );
});
