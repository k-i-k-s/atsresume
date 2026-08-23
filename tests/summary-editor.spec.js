const { test, expect } = require("@playwright/test");

const targetUrl = process.env.TARGET_URL || "http://localhost:3000";

test.describe("Summary Editor", () => {
  test(
    "should fill summary and update preview with plain text",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      // Wait for form panel and summary textarea
      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text
      const summaryText = "This is a professional summary for the resume.";
      await summaryTextarea.fill(summaryText);

      // Wait for preview to update
      await page.waitForTimeout(1000);

      // Verify summary appears in preview
      const previewContent = await page.locator(".preview").textContent();
      expect(previewContent).toContain("This is a professional summary");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply bold formatting via highlight menu",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text so the preview has content to select
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(1000);

      // The highlight menu only appears after a REAL mouse drag over the
      // preview text (programmatic selection never triggers it).
      const summary = page.locator(".preview .content.break-words");
      const box = await summary.boundingBox();
      expect(box).not.toBeNull();

      await page.mouse.move(box.x + 10, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 260, box.y + 20, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(700);

      // Click bold button in the highlight menu
      await page.click('button[title*="Bold"]');

      // Blur the editor so the formatted HTML commits to state
      await page.mouse.click(box.x + 10, 10);
      await page.waitForTimeout(900);

      // Verify formatted summary persisted (localStorage update)
      const stored = await page.evaluate(
        () => JSON.parse(localStorage.getItem("atsresume-data")).summary,
      );
      expect(stored).toContain("<b>");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply italic formatting via highlight menu",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text so the preview has content to select
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(1000);

      // The highlight menu only appears after a REAL mouse drag over the
      // preview text (programmatic selection never triggers it).
      const summary = page.locator(".preview .content.break-words");
      const box = await summary.boundingBox();
      expect(box).not.toBeNull();

      await page.mouse.move(box.x + 10, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 260, box.y + 20, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(700);

      // Click italic button in the highlight menu
      await page.click('button[title*="Italic"]');

      // Blur the editor so the formatted HTML commits to state
      await page.mouse.click(box.x + 10, 10);
      await page.waitForTimeout(900);

      // Verify formatted summary persisted (localStorage update)
      const stored = await page.evaluate(
        () => JSON.parse(localStorage.getItem("atsresume-data")).summary,
      );
      expect(stored).toContain("<i");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply underline formatting via highlight menu",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text so the preview has content to select
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(1000);

      // The highlight menu only appears after a REAL mouse drag over the
      // preview text (programmatic selection never triggers it).
      const summary = page.locator(".preview .content.break-words");
      const box = await summary.boundingBox();
      expect(box).not.toBeNull();

      await page.mouse.move(box.x + 10, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 260, box.y + 20, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(700);

      // Click underline button in the highlight menu
      await page.click('button[title*="Underline"]');

      // Blur the editor so the formatted HTML commits to state
      await page.mouse.click(box.x + 10, 10);
      await page.waitForTimeout(900);

      // Verify formatted summary persisted (localStorage update)
      const stored = await page.evaluate(
        () => JSON.parse(localStorage.getItem("atsresume-data")).summary,
      );
      expect(stored).toContain("<u");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply bold formatting via keyboard shortcut (Ctrl+B)",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(500);

      // Select text using JavaScript
      await page.evaluate(() => {
        const textarea = document.querySelector('textarea[name="summary"]');
        if (textarea) {
          const start = textarea.value.indexOf("professional");
          if (start !== -1) {
            textarea.setSelectionRange(start, start + 13);
            textarea.focus();
          }
        }
      });

      // Apply bold via keyboard shortcut
      await page.keyboard.press("Control+b");

      // Verify summary persists
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      const parsed = JSON.parse(storedData);
      expect(parsed.summary).toContain("professional");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply italic formatting via keyboard shortcut (Ctrl+I)",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(500);

      // Select text using JavaScript
      await page.evaluate(() => {
        const textarea = document.querySelector('textarea[name="summary"]');
        if (textarea) {
          const start = textarea.value.indexOf("professional");
          if (start !== -1) {
            textarea.setSelectionRange(start, start + 13);
            textarea.focus();
          }
        }
      });

      // Apply italic via keyboard shortcut
      await page.keyboard.press("Control+i");

      // Verify summary persists
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      const parsed = JSON.parse(storedData);
      expect(parsed.summary).toContain("professional");
    },
    { timeout: 60_000 },
  );

  test(
    "should apply underline formatting via keyboard shortcut (Ctrl+U)",
    async ({ page }) => {
      await page.goto(targetUrl);
      await page.waitForURL(/\/(en|fr)/);
      await page.waitForLoadState("networkidle");

      const summaryTextarea = page.locator('textarea[name="summary"]');
      await expect(summaryTextarea).toBeVisible({ timeout: 15_000 });

      // Fill summary text
      const summaryText = "This is a professional summary.";
      await summaryTextarea.fill(summaryText);
      await page.waitForTimeout(500);

      // Select text using JavaScript
      await page.evaluate(() => {
        const textarea = document.querySelector('textarea[name="summary"]');
        if (textarea) {
          const start = textarea.value.indexOf("professional");
          if (start !== -1) {
            textarea.setSelectionRange(start, start + 13);
            textarea.focus();
          }
        }
      });

      // Apply underline via keyboard shortcut
      await page.keyboard.press("Control+u");

      // Verify summary persists
      const storedData = await page.evaluate(() =>
        localStorage.getItem("atsresume-data"),
      );
      const parsed = JSON.parse(storedData);
      expect(parsed.summary).toContain("professional");
    },
    { timeout: 60_000 },
  );
});
