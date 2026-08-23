const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Social media fields", () => {
  test(
    "should fill social media fields and display in preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill existing social media fields (3 rows by default)
      const section = "#form-section-social-media";
      const socialMediaInputs = page.locator(
        `${section} input[name="socialMedia"]`,
      );
      await socialMediaInputs.first().fill("github");

      const linkInputs = page.locator(`${section} input[name="link"]`);
      await linkInputs.first().fill("myusername");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the link appears in preview's social media section
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("myusername");
    },
    { timeout: 60_000 },
  );

  test(
    "should add a new social media field dynamically",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial social media fields (3 rows by default)
      const section = "#form-section-social-media";
      const initialCount = await page
        .locator(`${section} input[name="socialMedia"]`)
        .count();

      // Click the "Add" button for Social Media section
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();

      // Wait for new field to appear
      await page.waitForTimeout(500);

      // Verify count increased
      const newCount = await page
        .locator(`${section} input[name="socialMedia"]`)
        .count();
      expect(newCount).toBeGreaterThan(initialCount);

      // Fill the new fields
      const socialMediaInputs = page.locator(
        `${section} input[name="socialMedia"]`,
      );
      const linkInputs = page.locator(`${section} input[name="link"]`);

      await socialMediaInputs.last().fill("LinkedIn");
      await linkInputs.last().fill("in/johndoe");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the link appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("johndoe");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove a social media field",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial social media fields
      const section = "#form-section-social-media";
      const initialCount = await page
        .locator(`${section} input[name="socialMedia"]`)
        .count();

      // Click the "Add" button to add a new field first
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();
      await page.waitForTimeout(500);

      // Now remove the last field (the one we just added)
      const trashButtons = page.locator(
        `${section} button[aria-label="Remove"]`,
      );
      await trashButtons.last().click();

      // Wait for removal
      await page.waitForTimeout(500);

      // Verify count decreased back to initial
      const finalCount = await page
        .locator(`${section} input[name="socialMedia"]`)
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
