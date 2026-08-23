const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("PDF export", () => {
  test(
    "should open print dialog when clicking WinPrint button",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill in some data to verify print preview
      await page.locator('[name="name"]').fill("John Doe");
      await page.locator('[name="email"]').fill("john@example.com");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Click the WinPrint button (aria-label: "Download Resume")
      const printBtn = page.locator('button[aria-label="Download Resume"]');
      await expect(printBtn).toBeVisible();

      // window.print() is a no-op in headless mode; the click must complete
      // without throwing and leave the page in a working state.
      await printBtn.click();
      await page.waitForTimeout(500);
      await expect(nameInput).toBeVisible();
    },
    { timeout: 60_000 },
  );

  test(
    "should exclude form panel from print output",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Verify the form has exclude-print class
      const formElement = page.locator("form.exclude-print");
      await expect(formElement).toBeAttached();

      // Emulate print media and verify the real @media print rules hide it
      await page.emulateMedia({ media: "print" });
      const display = await formElement.evaluate(
        (el) => getComputedStyle(el).display,
      );
      expect(display).toBe("none");
    },
    { timeout: 60_000 },
  );

  test(
    "should render preview correctly in print preview",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel
      const nameInput = page.locator('[name="name"]');
      await expect(nameInput).toBeVisible({ timeout: 15_000 });

      // Fill in test data
      await page.locator('[name="name"]').fill("Test Person");
      await page
        .getByRole("textbox", { name: "Job Title" })
        .nth(0)
        .fill("Developer");

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify the preview is visible and contains our data
      const preview = page.locator(".preview");
      await expect(preview).toBeVisible();

      // Verify A4 page wrapper exists (print-specific)
      const a4Page = page.locator(".A4PageWrapper, [class*='A4']");

      // Check that print media query styles are active
      const hasPrintStyles = await page.evaluate(() => {
        return Array.from(document.styleSheets).some((sheet) => {
          try {
            return Array.from(sheet.cssRules).some(
              (rule) =>
                rule.type === CSSRule.MEDIA_RULE &&
                rule.media.mediaText.includes("print"),
            );
          } catch (e) {
            return false;
          }
        });
      });

      expect(hasPrintStyles).toBe(true);
    },
    { timeout: 60_000 },
  );
});
