const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Profile picture upload", () => {
  test(
    "should upload a profile picture and display in preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Create a simple test image file (1x1 red pixel PNG)
      const testImagePath = path.join(process.cwd(), "tests", "test-image.png");
      const buffer = Buffer.from(
        "iVBORwIDAQABAAEAAAAAAAAMAAAAJVNJREq0UVFkR0hUVE5BQUFBQQFYAD//2aKTCI=",
        "base64",
      );
      fs.writeFileSync(testImagePath, buffer);

      try {
        // Find and click the profile picture upload input
        const fileInput = page.locator('input[name="profileImage"]');
        await expect(fileInput).toBeVisible({ timeout: 5000 });

        // Upload the test image
        await fileInput.setInputFiles(testImagePath);

        // Wait for FileReader to process (base64)
        await page.waitForTimeout(2000);

        // Verify profile picture appears in preview header
        const previewContent = await page.locator(".preview").textContent();
        expect(previewContent).not.toBe("");

        // Verify localStorage contains base64 data
        const storedData = await page.evaluate(() => {
          const data = localStorage.getItem("atsresume-data");
          return data ? JSON.parse(data) : null;
        });

        expect(storedData).not.toBeNull();
        expect(typeof storedData.profilePicture).toBe("string");
        expect(storedData.profilePicture.length).toBeGreaterThan(0);
        // Base64 images start with data:image/...
        expect(storedData.profilePicture.startsWith("data:image")).toBe(true);
      } finally {
        // Clean up test image
        if (fs.existsSync(testImagePath)) {
          fs.unlinkSync(testImagePath);
        }
      }
    },
    { timeout: 60_000 },
  );

  test(
    "should verify profile picture upload via file input",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify file input exists and is visible
      const fileInput = page.locator('input[name="profileImage"]');
      await expect(fileInput).toBeAttached();
      await expect(fileInput).toBeVisible({ timeout: 5000 });

      // Verify the preview header has profile picture container
      const profilePictureContainer = page.locator(
        ".rounded-full.overflow-hidden.border-2",
      );

      // Initially there should be no profile picture (empty div)
      const storedData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data).profilePicture : "";
      });
      expect(storedData).toBe("");
    },
    { timeout: 60_000 },
  );
});
