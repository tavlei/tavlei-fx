import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.context().setOffline(true);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.copied = text; } },
  }));
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?show=void&layers=010');
  await page.waitForFunction(() => window.__ready);
  await page.locator('.mix').click();
  const ids = ['projectile/orb:fire', 'projectile/orb:ice', 'sky_strike/orbital_beam:holy',
    'slash/combo:lightning', 'shield/dome:arcane', 'sky_strike/eclipse:dark',
    'ground_slam/spikes:fire', 'sky_strike/lightning_strike:lightning'];
  for (const [i, id] of ids.entries()) {
    await page.keyboard.press(String(i + 1));
    await page.getByText('Copy code', { exact: true }).click();
    const code = await page.evaluate(() => window.copied);
    assert.ok(code.includes(id), code);
    assert.doesNotMatch(code, /\{ from, to|\{ at[, }]|, at\)/);
    if (!i) assert.match(code, /status\(enemy, 'status\/burn', \{ seconds: 3 \}\)/);
    if (i === 4) assert.match(code, /loop\.stop\(\)/);
    const copy = page.getByRole('button', { name: 'Copy AI prompt' });
    assert.equal(await copy.count(), 1);
    await copy.click();
    const prompt = await page.evaluate(() => window.copied);
    assert.ok(prompt.includes(code.split('\n')[0]), prompt);
    assert.equal(prompt.includes('Object3D'), i === 0);
    assert.equal(prompt.includes('loop.stop()'), i === 4);
    assert.doesNotMatch(prompt, /portal\/ground/);
    const keys = [id.split(':')[0] + '/toon'];
    if (i === 0) keys.push('status/burn/toon');
    const inputs = keys.map(key => '"' + key + '"').join(' ');
    assert.ok(prompt.includes('--registry effects.json ' + inputs + '\n'), prompt);
    assert.ok(prompt.includes('--vite fx-textures.mjs ' + inputs + '\n'), prompt);
    for (const key of keys) assert.ok(prompt.includes('--textures ' + key + ' '), prompt);
    assert.ok(await copy.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
  }
  await page.locator('.specials button').nth(1).click();
  assert.ok(await page.locator('.single-prompt').isHidden());
  assert.deepEqual(errors, []);
  console.log('PASS all eight number keys, selected code and agent prompts');
} finally { await browser.close(); }
