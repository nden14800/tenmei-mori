const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  await new Promise((resolve) => server.listen(4173, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const viewport of [
      { name: 'desktop', width: 1440, height: 960 },
      { name: 'mobile', width: 390, height: 844 },
    ]) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      await page.addInitScript(() => localStorage.setItem('tenmei_tutorial_shown', '1'));
      await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => typeof window.TenmeiSlipStudio?.open === 'function');

      await page.evaluate(() => window.showView('lab'));
      await page.evaluate(() => window.TenmeiSlipStudio.open());
      const dialog = page.locator('#lab-slip-studio-dialog');
      await dialog.waitFor({ state: 'visible' });
      assert.equal(await dialog.evaluate((node) => node.open), true, viewport.name + ': preview dialog did not open');

      const bounds = await dialog.boundingBox();
      assert(bounds, viewport.name + ': preview dialog has no visible bounds');
      assert(bounds.x >= 0 && bounds.y >= 0, viewport.name + ': preview dialog is clipped at the top/left');
      assert(bounds.x + bounds.width <= viewport.width + 1, viewport.name + ': preview dialog exceeds viewport width');
      assert(bounds.y + bounds.height <= viewport.height + 1, viewport.name + ': preview dialog exceeds viewport height');

      await page.locator('[data-slip-variant="editorial"]').click();
      assert.equal(await page.locator('#lab-slip-preview').getAttribute('data-variant'), 'editorial');
      assert.equal(await page.locator('[data-slip-variant="editorial"]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('[data-slip-variant="classic"]').getAttribute('aria-pressed'), 'false');

      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.getElementById('lab-slip-studio-dialog').open);
      await page.evaluate(() => window.TenmeiSlipStudio.open());
      await page.locator('.lab-slip-studio-close').click();
      await page.waitForFunction(() => !document.getElementById('lab-slip-studio-dialog').open);

      // Resolve the site's privacy-choice overlay before testing unrelated controls.
      const cookieBanner = page.locator('#cookie-banner');
      if (await cookieBanner.isVisible()) {
        await page.locator('#cookie-banner .cookie-banner__secondary').click();
        await cookieBanner.waitFor({ state: 'hidden' });
      }

      await page.evaluate(() => window.showView('developer'));
      const tools = page.locator('#view-developer .developer-study-tools-panel');
      await tools.waitFor({ state: 'visible' });
      const disclosure = page.locator('#view-developer .developer-study-tool-disclosure');
      const disclosureSummary = disclosure.locator('summary');
      const disclosureChevron = disclosure.locator('.developer-study-tool-chevron');
      assert.equal(await disclosureChevron.isVisible(), true, viewport.name + ': disclosure chevron is not visible');
      assert.equal(await disclosure.evaluate((node) => node.open), false, viewport.name + ': disclosure should start collapsed');
      assert.equal(await disclosureChevron.evaluate((node) => getComputedStyle(node).transform), 'none', viewport.name + ': collapsed chevron should point down');
      const disclosureBounds = await disclosureSummary.boundingBox();
      const chevronBounds = await disclosureChevron.boundingBox();
      assert(disclosureBounds && chevronBounds, viewport.name + ': disclosure alignment bounds missing');
      assert(Math.abs((disclosureBounds.x + disclosureBounds.width) - (chevronBounds.x + chevronBounds.width)) <= 2, viewport.name + ': disclosure chevron is not aligned to the far edge');
      const maintenanceHeadingFont = await page.locator('.developer-study-maintenance-tool h3').evaluate((node) => getComputedStyle(node).fontFamily);
      const sharedBodyFont = await page.locator('.developer-study-repository-name').first().evaluate((node) => getComputedStyle(node).fontFamily);
      assert.equal(maintenanceHeadingFont, sharedBodyFont, viewport.name + ': maintenance preview heading font differs from the developer page body font');
      await disclosureSummary.click();
      await page.locator('#developer-secret-input').waitFor({ state: 'visible' });
      assert.equal(await disclosure.evaluate((node) => node.open), true, viewport.name + ': disclosure did not open');
      assert.notEqual(await disclosureChevron.evaluate((node) => getComputedStyle(node).transform), 'none', viewport.name + ': expanded chevron did not rotate');
      assert.equal(await page.locator('#view-developer .developer-study-maintenance-tool button').count(), 1);

      // Clear transient toast overlays; the following click is the control under test.
      await page.evaluate(() => {
        const toastContainer = document.getElementById('toast-container');
        if (toastContainer) toastContainer.replaceChildren();
      });
      await page.locator('#view-developer .developer-study-maintenance-tool button').click();
      await page.locator('.maintenance-screen').waitFor({ state: 'visible' });
      assert.match(await page.locator('.maintenance-screen').innerText(), /表示確認モード|MAINTENANCE PREVIEW|プレビュー/);

      results.push({ viewport: viewport.name, dialog: true, variants: true, escapeClose: true, closeButton: true, developerTools: true, maintenancePreview: true });
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  console.log('TENMEI Labs browser regression passed.');
  console.log(JSON.stringify(results, null, 2));
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
