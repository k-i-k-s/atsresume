const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Skills drag-and-drop", () => {
  test(
    "should add a new skill within a group",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Add a new skill line to the first skills group (Technical Skills)
      const addBtn = page.locator(
        '#form-skill-group-0 button[aria-label="Add"]',
      );
      await addBtn.click();

      // Wait for new input to appear
      await page.waitForTimeout(500);

      // Fill the new skill input (name matches the group title)
      const headingText = await page
        .locator("#form-skill-group-0 .input-title")
        .textContent();
      const skillInputs = page.locator(
        `input[name="${headingText?.trim() || "Technical Skills"}"]`,
      );
      await skillInputs.last().fill("New Skill");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the new skill appears in preview skills section
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("New Skill");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove existing skill from a group",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial skills in Technical Skills group
      const skillInputs = page.locator('input[name="Technical Skills"]');
      const initialSkillCount = await skillInputs.count();

      // Remove the last skill line of the first group (row-scoped Remove button)
      const removeButtons = page.locator(
        '#form-skill-group-0 button[aria-label="Remove"]',
      );
      await removeButtons.last().click();

      // Wait for removal
      await page.waitForTimeout(500);

      // Verify count decreased
      const newSkillCount = await skillInputs.count();
      expect(newSkillCount).toBe(initialSkillCount - 1);
    },
    { timeout: 60_000 },
  );

  test(
    "should identify skills groups on preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify skills groups exist in preview (they should by default)
      const skillsSection = page.locator(".preview .section-title", {
        hasText: /Skills/,
      });
      const skillsCount = await skillsSection.count();
      expect(skillsCount).toBeGreaterThanOrEqual(2);

      // Verify each skills group has content
      const skillsContent = await skillsSection.first().textContent();
      expect((skillsContent || "").trim()).not.toBe("");
    },
    { timeout: 60_000 },
  );

  test(
    "should verify drag-and-drop reordering works",
    async ({ browserName, page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Focus the first skills group drag handle in the preview
      const focusHandle = (index) =>
        page.evaluate((i) => {
          const handles = [
            ...document.querySelectorAll(".preview .dnd-item > .drag-handle"),
          ];
          const groups = handles.filter((h) => {
            const item = h.closest(".dnd-item");
            return (
              item &&
              !item.querySelector("p.content.i-bold") &&
              /Skills/.test(item.textContent || "")
            );
          });
          if (groups[i]) groups[i].focus();
        }, index);

      await focusHandle(0);
      await page.keyboard.press("Space"); // lift
      await page.waitForSelector(".dnd-item-dragging"); // item enters drag state
      await page.keyboard.press("ArrowDown"); // move one slot down
      await page.waitForTimeout(400);
      await page.keyboard.press("Space"); // drop
      await page.waitForTimeout(800);

      // Verify persisted group order: Technical Skills moved down one slot
      const newOrder = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("atsresume-data")).skills.map(
          (s) => s.title,
        ),
      );
      expect(newOrder).toEqual([
        "Soft Skills",
        "Technical Skills",
        "Additional Skills",
      ]);
    },
    { timeout: 60_000 },
  );
});
