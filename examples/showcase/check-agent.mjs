import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.context().setOffline(true);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => {
      if (window.deny) throw new Error('denied');
      window.copied = text;
    } },
  }));
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?show=void&layers=010&junk=BADINPUT');
  await page.waitForFunction(() => window.__ready);
  await page.locator('.mix').click();
  const copy = page.getByRole('button', { name: 'Copy AI prompt' });
  assert.equal(await copy.count(), 1);
  await copy.focus();
  await page.keyboard.press('Enter');
  assert.equal(await copy.innerText(), 'Prompt copied');
  const prompt = await page.evaluate(() => window.copied);
  assert.match(prompt, /Singularity/);
  assert.match(prompt, /portal\/ground/);
  assert.match(prompt, /"\?show=void&layers=010"/);
  assert.doesNotMatch(prompt, /BADINPUT|black_hole|shockwave/);
  await page.locator('.restore').click();
  assert.equal(await copy.innerText(), 'Copy AI prompt');
  await page.evaluate(() => { window.deny = true; });
  const dialog = page.waitForEvent('dialog');
  const click = copy.click();
  const fallback = await dialog;
  const full = fallback.defaultValue();
  await fallback.dismiss();
  await click;
  assert.match(full, /"\?show=void"/);
  assert.match(full, /black_hole/);
  assert.match(full, /shockwave/);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('.mix').evaluate(el => el === document.activeElement));
  await page.evaluate(() => { window.deny = false; });
  await page.locator('.specials button').nth(7).click();
  await page.locator('.mix').click();
  for (const [width, height] of [[320,568],[390,700],[740,360],[1280,720]]) {
    await page.setViewportSize({ width, height });
    await copy.click();
    assert.match(await page.evaluate(() => window.copied), /Tempest/);
    assert.ok(await copy.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
        el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight;
    }));
  }
  assert.deepEqual(errors, []);
  console.log('OK: selected layers, restore, clipboard fallback, keyboard, portrait, landscape, desktop');
} finally { await browser.close(); }
