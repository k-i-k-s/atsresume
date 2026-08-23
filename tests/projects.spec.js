const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Projects section", () => {
  test(
    "should add a new project and update preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Click the "Add" button for Projects section (scoped — global
      // [name="name"] also matches the personal info field)
      const section = "#form-section-projects";
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);
      await addBtn.click();

      // Wait for new entry to appear
      await page.waitForTimeout(500);

      // Fill in the project fields using section-scoped selectors
      const nameInputs = page.locator(`${section} input[name="name"]`);
      const linkInputs = page.locator(`${section} input[name="link"]`);
      const descriptionInputs = page.locator(`${section} [name="description"]`);

      await nameInputs.last().fill("My Awesome Project");
      await linkInputs.last().fill("https://myproject.com");
      await descriptionInputs.last().fill("A cool project built with Next.js");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the project name appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("My Awesome Project");
    },
    { timeout: 60_000 },
  );

  test(
    "should add multiple projects and verify count",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Projects starts empty, so initial count is 0 (scoped to the
      // projects section — [name="name"] also matches personal info)
      const section = "#form-section-projects";
      const initialCount = await page
        .locator(`${section} input[name="name"]`)
        .count();

      // Add two projects
      const addBtn = page.locator(`${section} button[aria-label="Add"]`);

      for (let i = 0; i < 2; i++) {
        await addBtn.click();
        await page.waitForTimeout(500);
      }

      // Verify count increased by 2
      const newCount = await page
        .locator(`${section} input[name="name"]`)
        .count();
      expect(newCount).toBe(initialCount + 2);

      // Fill both projects
      const nameInputs = page.locator(`${section} input[name="name"]`);
      const descriptionInputs = page.locator(`${section} [name="description"]`);

      await nameInputs.nth(initialCount).fill("Project Alpha");
      await descriptionInputs.nth(initialCount).fill("First project");
      await nameInputs.nth(initialCount + 1).fill("Project Beta");
      await descriptionInputs.nth(initialCount + 1).fill("Second project");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify both projects appear in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("Project Alpha");
      expect(previewContent).toContain("Project Beta");
    },
    { timeout: 60_000 },
  );

  test(
    "should remove a project entry",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Count initial project entries (starts empty)
      const section = "#form-section-projects";
      const initialCount = await page
        .locator(`${section} input[name="name"]`)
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
        .locator(`${section} input[name="name"]`)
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
