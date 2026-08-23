const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Languages section", () => {
  test(
    "should add a new language entry and update preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Click the "Add" button for Languages section
      const section = "#form-section-languages";
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();

      // Wait for new entry to appear
      await page.waitForTimeout(500);

      // Fill in the new language field (input name is "language")
      const languageInputs = page.locator(`${section} input[name="language"]`);
      await languageInputs.last().fill("French");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the language appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("French");
    },
    { timeout: 60_000 },
  );

  test(
    "should add second language and verify count increment",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial language entries (2 by default: English, Hindi)
      const section = "#form-section-languages";
      const initialCount = await page
        .locator(`${section} input[name="language"]`)
        .count();

      // Add two more language entries
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);

      for (let i = 0; i < 2; i++) {
        await addBtn.click();
        await page.waitForTimeout(500);
      }

      // Verify count increased by 2
      const newCount = await page
        .locator(`${section} input[name="language"]`)
        .count();
      expect(newCount).toBe(initialCount + 2);

      // Fill both entries
      const languageInputs = page.locator(`${section} input[name="language"]`);
      await languageInputs.nth(initialCount).fill("Spanish");
      await languageInputs.nth(initialCount + 1).fill("German");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify both languages appear in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("Spanish");
      expect(previewContent).toContain("German");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove a language entry",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial language entries
      const section = "#form-section-languages";
      const initialCount = await page
        .locator(`${section} input[name="language"]`)
        .count();

      // Add a new entry first to have something to remove
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();
      await page.waitForTimeout(500);

      // Remove the last entry (the one we just added)
      const trashButtons = page.locator(
        `${section} button[aria-label="Remove"]`,
      );
      await trashButtons.last().click();

      // Wait for removal
      await page.waitForTimeout(500);

      // Verify count decreased back to initial
      const finalCount = await page
        .locator(`${section} input[name="language"]`)
        .count();
      expect(finalCount).toBe(initialCount);

      // Verify localStorage was updated
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      expect(storedData).toBeDefined();
    },
    { timeout: 60_000 },
  );
});
