import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, offline: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const canvas = page.locator('canvas').first();
  const base = pathToFileURL('out/Tavlei-Arena.html').href;
  const frame = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    return canvas.screenshot();
  };
  await page.goto(base + '?show=wings');
  await page.waitForFunction(() => window.__ready);
  await page.waitForTimeout(600);
  await page.keyboard.press('p');
  await page.keyboard.press('Tab');
  assert.ok(await canvas.evaluate(el => el === document.activeElement), 'camera should be reachable with Tab');
  assert.ok(await canvas.evaluate(el => parseFloat(getComputedStyle(el).outlineOffset) < 0));
  assert.ok(await page.locator('#camera-keys').isVisible());
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#camera-keys').isHidden());
  const initial = await frame();
  for (const key of ['ArrowRight', 'ArrowUp', '=', '-']) {
    await page.keyboard.press(key);
    assert.ok(!initial.equals(await frame()), key + ' should move the camera');
    await page.keyboard.press('Home');
    assert.ok(initial.equals(await frame()), 'Home restores framing after ' + key);
  }
  await page.keyboard.press('Tab');
  assert.ok(await canvas.evaluate(el => el !== document.activeElement));
  await page.locator('.browse').press('Enter');
  const search = page.getByLabel('Search effects');
  await search.press('ArrowDown');
  assert.ok(await page.evaluate(() => document.activeElement.matches('.choices button')));
  await page.keyboard.press('Escape');
  await canvas.focus();
  await page.keyboard.press('Escape');
  assert.ok(initial.equals(await frame()), 'catalogue navigation must not move camera');
  await page.goto(base + '?show=void&cam=0,2,7,0,1,0');
  await page.waitForFunction(() => window.__ready);
  assert.equal(await canvas.getAttribute('tabindex'), null);
  assert.deepEqual(errors, []);
  console.log('Keyboard orbit, zoom, reset, Tab, catalogue and custom camera OK');
} finally { await browser.close(); }
