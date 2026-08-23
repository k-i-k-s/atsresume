const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Responsive layout", () => {
  test(
    "should stack form and preview vertically on mobile viewport",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Set viewport to mobile (375x812)
      await page.setViewportSize({ width: 375, height: 812 });

      // Wait for layout to adjust
      await page.waitForTimeout(500);

      // Verify form panel is visible on mobile
      const formElement = page.locator("form").first();
      await expect(formElement).toBeVisible();

      // Verify preview is visible on mobile
      const preview = page.locator(".preview");
      await expect(preview).toBeVisible();

      // On mobile, elements should stack vertically (check bounding boxes)
      const formBox = await formElement.boundingBox();
      const previewBox = await preview.boundingBox();

      if (formBox && previewBox) {
        // On mobile, elements should be stacked - the one appearing first in DOM
        // should have smaller Y coordinate
        expect(formBox.y).toBeLessThan(previewBox.y);

        // Mobile layout should use full width for each element
        expect(formBox.width).toBeGreaterThanOrEqual(350);
        expect(previewBox.width).toBeGreaterThanOrEqual(350);
      }
    },
    { timeout: 60_000 },
  );

  test(
    "should display side-by-side layout on desktop viewport",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Set viewport to desktop (1920x1080)
      await page.setViewportSize({ width: 1920, height: 1080 });

      // Wait for layout to adjust
      await page.waitForTimeout(500);

      // Verify form panel is visible on desktop
      const formElement = page.locator("form").first();
      await expect(formElement).toBeVisible();

      // Verify preview is visible on desktop
      const preview = page.locator(".preview");
      await expect(preview).toBeVisible();
      const formBox = await formElement.boundingBox();
      const previewBox = await preview.boundingBox();

      // The app container is capped at max-w-7xl (1280px), so at a 1920px
      // viewport the content area is ~1280px, not full width. Assert
      // side-by-side placement instead of exact widths.
      if (formBox && previewBox) {
        // Preview must sit to the right of the form (side-by-side, not stacked)
        expect(previewBox.x).toBeGreaterThan(formBox.x);

        // They should be at similar Y positions (side-by-side)
        const yDiff = Math.abs(formBox.y - previewBox.y);
        expect(yDiff).toBeLessThan(100);
      }
    },
    { timeout: 60_000 },
  );

  test(
    "should verify responsive behavior at different breakpoints",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Test tablet viewport (768x1024)
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.waitForTimeout(500);

      const formElement = page.locator("form").first();
      const preview = page.locator(".preview");

      await expect(formElement).toBeVisible();
      await expect(preview).toBeVisible();

      // On tablet, layout may be side-by-side or stacked depending on CSS
      const formBox = await formElement.boundingBox();
      const previewBox = await preview.boundingBox();

      if (formBox && previewBox) {
        // Both elements should fit within viewport width
        expect(formBox.width).toBeLessThanOrEqual(768);
        expect(previewBox.width).toBeLessThanOrEqual(768);
      }

      // Reset to mobile
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(500);

      // Verify both elements still visible on mobile
      await expect(formElement).toBeVisible();
      await expect(preview).toBeVisible();
    },
    { timeout: 60_000 },
  );
});
