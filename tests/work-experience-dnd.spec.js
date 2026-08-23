const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Work experience drag-and-drop", () => {
  test(
    "should add at least 2 work experience entries",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial work experience rows
      const rowCount = () =>
        page.evaluate(
          () =>
            document.querySelectorAll(
              "#form-section-work-experience div[id^='form-work-experience-']",
            ).length,
        );
      const initialCount = await rowCount();

      // Add 2 more entries via the section-scoped Add button
      const addBtn = page.locator(
        '#form-section-work-experience button[aria-label="Add"]',
      );
      for (let i = 0; i < 2; i++) {
        await addBtn.click();
        await page.waitForTimeout(500);
      }

      // Verify count increased by 2
      const newCount = await rowCount();
      expect(newCount).toBe(initialCount + 2);

      // Fill in both new entries (they come after initial ones; the company
      // field is the first input in each row and has no name attribute)
      for (let i = 0; i < 2; i++) {
        const rowIndex = initialCount + i;
        await page
          .locator(`#form-work-experience-${rowIndex} input`)
          .first()
          .fill(i === 0 ? "Company A" : "Company B");
        await page
          .locator(`#form-work-experience-${rowIndex} input[name="position"]`)
          .fill(i === 0 ? "Developer A" : "Developer B");
      }

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify both entries appear in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("Company A");
      expect(previewContent).toContain("Company B");
    },
    { timeout: 60_000 },
  );

  test(
    "should verify work experience reorder capability via DnD",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Focus the first work experience drag handle in the preview
      const focusHandle = () =>
        page.evaluate(() => {
          const handles = [
            ...document.querySelectorAll(".preview .dnd-item > .drag-handle"),
          ];
          const el = handles.find(
            (h) => !!h.closest(".dnd-item")?.querySelector("p.content.i-bold"),
          );
          if (el) el.focus();
        });

      await focusHandle();
      await page.keyboard.press("Space"); // lift
      await page.waitForSelector(".dnd-item-dragging"); // item enters drag state
      await page.keyboard.press("ArrowDown"); // move one slot down
      await page.waitForTimeout(400);
      await page.keyboard.press("Space"); // drop
      await page.waitForTimeout(800);

      // Verify persisted order: first entry moved down one slot
      const newOrder = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("atsresume-data")).workExperience.map(
          (w) => w.company,
        ),
      );
      expect(newOrder).toEqual(["Reilty Group", "Torph TTC", "HellX"]);
    },
    { timeout: 60_000 },
  );

  test(
    "should verify work experience entries exist and are visible",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify work experience entries exist in preview (whole items are the
      // dnd-items containing a company line)
      const workExpItems = page
        .locator(".preview .dnd-item")
        .filter({ has: page.locator("p.content.i-bold") });
      const count = await workExpItems.count();

      // There should be at least one entry (default or added)
      expect(count).toBeGreaterThanOrEqual(1);

      // Verify each item is visible
      if (count > 0) {
        const isVisible = await workExpItems.first().isVisible();
        expect(isVisible).toBeTruthy();
      }
    },
    { timeout: 60_000 },
  );

  test(
    "should verify localStorage contains work experience data",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Add a work experience entry via the section-scoped Add button
      const addBtn = page.locator(
        '#form-section-work-experience button[aria-label="Add"]',
      );
      await addBtn.click();
      await page.waitForTimeout(500);

      // Fill the new (last) row: company is the first input (no name attr)
      await page
        .locator("#form-work-experience-3 input")
        .first()
        .fill("Test Company");
      await page
        .locator('#form-work-experience-3 input[name="position"]')
        .fill("Test Position");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify localStorage contains work experience data
      const storedData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data) : null;
      });

      expect(storedData).not.toBeNull();
      expect(storedData.workExperience).toBeDefined();
      expect(Array.isArray(storedData.workExperience)).toBe(true);
      expect(
        storedData.workExperience.some((w) => w.company === "Test Company"),
      ).toBe(true);
    },
    { timeout: 60_000 },
  );
});
