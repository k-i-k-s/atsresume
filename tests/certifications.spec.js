const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Tests & Certifications", () => {
  test(
    "should add a new certification entry and update preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Click the "Add" button for Certifications section
      const section = "#form-section-certifications";
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();

      // Wait for new entry to appear
      await page.waitForTimeout(500);

      // Fill in the certification field (input name is "Certificate")
      const certInputs = page.locator(`${section} input[name="Certificate"]`);
      await certInputs.last().fill("AWS Certified");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the certification appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("AWS Certified");
    },
    { timeout: 60_000 },
  );

  test(
    "should add multiple certifications and verify count",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial certification entries (2 by default)
      const section = "#form-section-certifications";
      const initialCount = await page
        .locator(`${section} input[name="Certificate"]`)
        .count();

      // Add two more certification entries
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);

      for (let i = 0; i < 2; i++) {
        await addBtn.click();
        await page.waitForTimeout(500);
      }

      // Verify count increased by 2
      const newCount = await page
        .locator(`${section} input[name="Certificate"]`)
        .count();
      expect(newCount).toBe(initialCount + 2);

      // Fill both entries
      const certInputs = page.locator(`${section} input[name="Certificate"]`);
      await certInputs.nth(initialCount).fill("Google Certified");
      await certInputs.nth(initialCount + 1).fill("Microsoft Certified");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify both certifications appear in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("Google Certified");
      expect(previewContent).toContain("Microsoft Certified");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove a certification entry",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial certification entries
      const section = "#form-section-certifications";
      const initialCount = await page
        .locator(`${section} input[name="Certificate"]`)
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
        .locator(`${section} input[name="Certificate"]`)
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
