const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Education section", () => {
  test(
    "should add a new education entry and update preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Check initial education count (1 row by default)
      const section = "#form-section-education";
      const initialCount = await page
        .locator(`${section} input[name="school"]`)
        .count();

      // Click the "Add" button for Education section
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();

      // Wait for new entry to appear
      await page.waitForTimeout(500);

      const newCount = await page
        .locator(`${section} input[name="school"]`)
        .count();
      expect(newCount).toBeGreaterThan(initialCount);

      // Fill in the new entry (last row) using section-scoped selectors
      const schoolInputs = page.locator(`${section} input[name="school"]`);
      const degreeInputs = page.locator(`${section} input[name="degree"]`);
      const startYearInputs = page.locator(
        `${section} input[name="startYear"]`,
      );
      const endYearInputs = page.locator(`${section} input[name="endYear"]`);

      await schoolInputs.last().fill("University of Tech");
      await degreeInputs.last().fill("Master of Science");
      await startYearInputs.last().fill("2021-09-01");
      await endYearInputs.last().fill("2025-06-30");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the school appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("University of Tech");
    },
    { timeout: 60_000 },
  );

  test(
    "should add second education entry and verify count",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial education entries (there's already one default)
      const section = "#form-section-education";
      const initialCount = await page
        .locator(`${section} input[name="school"]`)
        .count();

      // Add two more education entries
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);

      for (let i = 0; i < 2; i++) {
        await addBtn.click();
        await page.waitForTimeout(500);
      }

      // Verify count increased by 2
      const newCount = await page
        .locator(`${section} input[name="school"]`)
        .count();
      expect(newCount).toBe(initialCount + 2);

      // Fill both entries
      const schoolInputs = page.locator(`${section} input[name="school"]`);
      const degreeInputs = page.locator(`${section} input[name="degree"]`);

      await schoolInputs.nth(initialCount).fill("College A");
      await degreeInputs.nth(initialCount).fill("Bachelor's Degree");
      await schoolInputs.nth(initialCount + 1).fill("College B");
      await degreeInputs.nth(initialCount + 1).fill("Master's Degree");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify both entries appear in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("College A");
      expect(previewContent).toContain("College B");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove an education entry",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial education entries
      const section = "#form-section-education";
      const initialCount = await page
        .locator(`${section} input[name="school"]`)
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
        .locator(`${section} input[name="school"]`)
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
