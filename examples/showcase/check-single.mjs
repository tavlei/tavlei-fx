import { execFileSync } from 'node:child_process';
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
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href +
    '?fx=projectile%2Forb&style=realistic&element=lightning&junk=BADINPUT');
  await page.waitForFunction(() => window.__ready);
  const copy = page.getByRole('button', { name: 'Copy AI prompt' });
  for (const [id, origin, loop] of [
    ['projectile/orb', 'from: [-1.95, 1, 0], to: [2.2, 0.85, 0]', false],
    ['beam/heal', 'to: [1.07, 1, 0]', false],
    ['dash/air_dash', 'to: [1.95, 1, 0]', false],
    ['zone/wall', '[0, 0.025, 0]', true],
    ['cone/breath', '[-1.95, 1, 0]', true],
  ]) {
    if (id !== 'projectile/orb') {
      await page.locator('.browse').click();
      await page.locator('[data-id="' + id + '"]').click();
    }
    const snippet = await page.locator('#code').textContent();
    assert.ok(snippet.includes(origin), snippet);
    assert.ok(snippet.includes(id + ':'), snippet);
    if (id === 'projectile/orb') assert.ok(snippet.includes("orb:lightning") && snippet.includes("'realistic'"));
    assert.equal(await copy.count(), 1);
    await copy.click();
    const text = await page.evaluate(() => window.copied);
    assert.ok(text.includes(snippet.split('\n')[0]), text);
    assert.ok(text.includes('fx.update(dt) once per frame'));
    assert.equal(text.includes('loop.stop()'), loop);
    assert.doesNotMatch(text, /BADINPUT/);
    const style = snippet.match(/style: '([^']+)'/)[1];
    assert.ok(text.includes('--registry effects.json "' + id + '/' + style + '"'));
    assert.ok(text.includes('--textures ' + id + '/' + style + ' '), text);
    assert.ok(await copy.evaluate(el => el.getBoundingClientRect().right <= innerWidth && el.offsetHeight < 45));
    await page.getByText('Copy code', { exact: true }).click();
    assert.equal(await page.evaluate(() => window.copied), snippet);
  }
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?fx=aoe%2Fblizzard&style=toon&element=ice');
  await page.waitForFunction(() => window.__ready);
  await page.getByText('Copy preset', { exact: true }).click();
  const link = await page.evaluate(() => window.copied);
  const files = execFileSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts', '--textures', link]);
  assert.deepEqual(JSON.parse(files.toString()), ['assets/textures/toon/frost_flake.png', 'assets/textures/toon/frost_shard.png']);
  await page.locator('.stop').click();
  assert.equal(await copy.count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS single-effect prompts, coordinates, clipboard and reset');
} finally { await browser.close(); }
