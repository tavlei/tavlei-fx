import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, offline: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const open = async query => {
    await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?' + query);
    await page.waitForFunction(() => window.__ready);
  };
  const message = page.getByRole('status', { name: 'Preset' });
  for (const query of ['show=missing', 'fx=projectile%2Forb&style=missing', 'spell=missing']) {
    await open(query);
    assert.ok(await message.isVisible(), query);
    assert.match(await message.textContent(), /unavailable/i);
    assert.equal(await page.locator('.freeze').getAttribute('aria-label'), 'Resume animation');
    assert.equal(await page.locator('#code').textContent(), '');
    if (query.startsWith('spell')) await page.keyboard.press('p');
    else await page.locator('.specials button').nth(1).click();
    await page.waitForFunction(() => document.getElementById('code').textContent.includes('black_hole'));
    assert.ok(await message.isHidden());
  }
  await open('show=void&layers=000');
  assert.ok(await message.isHidden());
  assert.match(await page.locator('#code').textContent(), /black_hole/);
  assert.deepEqual(errors, []);
  console.log('PASS unavailable links, manual selection, resume and layer fallback');
} finally {
  await browser.close();
}
