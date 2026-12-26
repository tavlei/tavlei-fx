import { chromium } from 'playwright';
import { preview } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

// Pass a standalone starter directory after npm run build.
const root = resolve(process.argv[2]);
const expected = readFileSync(resolve(root, 'combo.mjs'), 'utf8');
const browser = await chromium.launch({ args: ['--disable-webgl'] });
try {
  const server = await preview({
    root, configFile: false, appType: 'mpa', preview: { host: '127.0.0.1', port: 0 },
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 480 } });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
    const response = await page.goto(server.resolvedUrls.local[0]);
    assert.equal(response.status(), 200);
    const source = page.getByLabel('combo.mjs');
    await source.waitFor();
    assert.equal(await source.inputValue(), expected);

    assert.ok(await page.locator('canvas').isHidden());
    await source.focus();
    assert.ok(await source.evaluate(el => el.selectionEnd - el.selectionStart === el.value.length));
    const language = page.getByLabel('Content');
    await language.selectOption('combo.ts');
    assert.equal(await page.getByLabel('combo.ts').inputValue(), readFileSync(resolve(root, 'combo.ts'), 'utf8'));
    await language.selectOption('AI prompt');
    await page.getByRole('button', { name: 'Copy', exact: true }).click();
    await page.getByText('Selected. Copy manually.').waitFor();
    assert.ok(await page.getByRole('textbox', { name: 'AI prompt' }).evaluate(el =>
      document.activeElement === el && el.selectionEnd - el.selectionStart === el.value.length && el.value.includes('playCombo')));
    await language.selectOption('combo.mjs');
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Retry' }).click()]);
    assert.equal(await source.inputValue(), expected);
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 480 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    assert.deepEqual(errors, []);
    console.log(await page.title(), 'WebGL fallback, exact source and retry OK');
  } finally { await server.close(); }
} finally { await browser.close(); }
