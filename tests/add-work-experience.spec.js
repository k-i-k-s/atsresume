const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Add work experience", () => {
  test(
    "should add a new work experience entry and update preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Check initial work experience row count (3 by default)
      const rowCount = () =>
        page.evaluate(
          () =>
            document.querySelectorAll(
              "#form-section-work-experience div[id^='form-work-experience-']",
            ).length,
        );
      const initialCount = await rowCount();

      // Click the "Add" button for Work Experience section (section-scoped)
      const addBtn = page.locator(
        '#form-section-work-experience button[aria-label="Add"]',
      );
      await addBtn.click();

      // Wait for new entry to appear
      await page.waitForTimeout(500);

      const newCount = await rowCount();
      expect(newCount).toBeGreaterThan(initialCount);

      // Fill in the new (last) row: company is the first input and has no
      // name attribute, so target it positionally
      await page
        .locator("#form-work-experience-3 input")
        .first()
        .fill("Acme Corp");
      await page
        .locator('#form-work-experience-3 input[name="position"]')
        .fill("Software Engineer");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the company name appears in preview
      const companyTexts = await page
        .locator(".preview p.content.i-bold")
        .allTextContents();
      expect(companyTexts.some((t) => t.includes("Acme Corp"))).toBe(true);

      // Verify localStorage was updated
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      const parsed = JSON.parse(storedData);
      const hasWorkExperience =
        parsed.workExperience &&
        parsed.workExperience.some((w) => w.company === "Acme Corp");
      expect(hasWorkExperience).toBe(true);
    },
    { timeout: 60_000 },
  );
});
