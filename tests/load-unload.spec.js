const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Load/Unload data", () => {
  test(
    "should save and load resume data from files",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill form with test data
      await page.locator('[name="name"]').fill("Saved Person");
      await page.locator('[name="email"]').fill("saved@example.com");
      await page
        .locator('#form-section-personal-information [name="position"]')
        .fill("Engineer");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Click the "Save" control (icon button wrapped in a labeled label) and
      // capture the real browser download it triggers.
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.click('label[aria-label="Save Data"] button'),
      ]);
      const savedPath = await download.path();
      expect(savedPath).toBeDefined();

      // Read the saved JSON file and verify it contains our values
      const savedData = JSON.parse(fs.readFileSync(savedPath, "utf8"));
      expect(savedData.name).toBe("Saved Person");
      expect(savedData.email).toBe("saved@example.com");
      expect(savedData.position).toBe("Engineer");

      // Change a field so the load below has something to revert
      await page.locator('[name="name"]').fill("Changed Name");
      await page.waitForTimeout(1000);

      // Upload the saved file through the hidden load input (accept-scoped,
      // since a bare input[type=file] also matches the profile image input)
      await page.setInputFiles('input[type=file][accept=".json"]', savedPath);

      // Wait for data to load
      await page.waitForTimeout(1000);

      // Verify all fields reverted from loaded data
      const loadedName = await page.locator('[name="name"]').inputValue();
      expect(loadedName).toBe("Saved Person");

      const loadedEmail = await page.locator('[name="email"]').inputValue();
      expect(loadedEmail).toBe("saved@example.com");

      // Verify localStorage contains the loaded data
      const storedData = await page.evaluate(() => {
        const data = localStorage.getItem("atsresume-data");
        return data ? JSON.parse(data) : null;
      });

      expect(storedData).not.toBeNull();
      expect(storedData.name).toBe("Saved Person");
    },
    { timeout: 60_000 },
  );

  test(
    "should verify load/unload buttons exist",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify Save and Load controls exist (icon buttons wrapped in labeled labels)
      const saveControl = page.locator('label[aria-label="Save Data"]');
      await expect(saveControl).toBeVisible();
      await expect(saveControl.locator("button")).toBeAttached();

      const loadLabel = page.locator('label[aria-label="Load Data"]');
      await expect(loadLabel).toBeVisible();

      // Verify the hidden file input used for loading exists
      const fileInput = page.locator('input[type=file][accept=".json"]');
      await expect(fileInput).toBeAttached();
    },
    { timeout: 60_000 },
  );
});
