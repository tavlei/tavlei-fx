// Exercise the WebGL example with the same folder depth as Pages.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
const host = 'https://tavlei.github.io/tavlei-fx/sprites/';
const live = process.env.TEST_PAGES === '1',
  dir = resolve(process.argv[2] ?? 'out/sprites');
const entries = JSON.parse(readFileSync(dir + '/index.json', 'utf8'));
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1340, height: 940 }, reducedMotion: 'reduce' });
  if (!live)
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(host)) return route.abort();
      const file = resolve(dir, url.split(/[?#]/)[0].slice(host.length));
      if (!file.startsWith(dir + sep)) return route.abort();
      const path = file.endsWith('pixi') ? file + '/index.html' : file;
      if (!existsSync(path)) return route.abort();
      return route.fulfill({ path, ...(path.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}) });
    });
  const p = await ctx.newPage();
  const errors = [],
    seen = new Set();
  p.setDefaultTimeout(live ? 18000 : 8000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error' || /already has key|not found in the Cache/.test(m.text()))
      errors.push(m.text().slice(0, 164));
  });
  p.on('response', (r) => {
    if (r.url().endsWith('/effect.png') && r.ok()) seen.add(r.url());
  });
  const frame = (n) => p.waitForFunction((n) => Number(document.getElementById('live').value) >= n, n);
  const clear = async () => {
    await p.locator('#reset').click();
    assert.equal(await p.locator('#live').innerText(), '0');
  };
  await p.goto(host + 'pixi/');
  await p.locator('body[data-ready=true]').waitFor();
  assert.equal(await p.locator('#live').innerText(), '0');
  assert.equal(await p.locator('#set option').count(), 16);
  assert.equal(await p.locator('#cards button').count(), 6);
  assert.equal(await p.locator('#name').innerText(), 'Familiar');
  await p.locator('#trio').click();
  await frame(3);
  if (process.env.VISUAL) {
    await p.waitForTimeout(1020);
    await p.screenshot({ path: 'out/pixi-1340.jpg', quality: 93 });
  }
  await clear();
  for (const w of [320, 375, 540, 733, 1024, 1440]) {
    await p.setViewportSize({ width: w, height: w < 600 ? 815 : 920 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at ' + w);
    if (w === 375 && process.env.VISUAL) {
      await p.locator('#trio').click();
      await frame(3);
      await p.waitForTimeout(1027);
      await p.screenshot({ path: 'out/pixi-375.jpg' });
      await clear();
    }
  }
  await p.locator('#screen').click({ position: { x: 166, y: 111 } });
  await frame(1);
  await p.keyboard.press('2');
  await frame(2);
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#live').innerText(), '0');
  for (const g of new Set(entries.map((e) => e.group))) {
    await p.locator('#set').selectOption(g);
    const deck = entries.filter((e) => e.group === g);
    for (const item of live ? deck.slice(0, 1) : deck) {
      await p.getByRole('button', { name: item.title, exact: true }).click();
      await frame(1);
      assert.equal(await p.locator('#name').innerText(), item.title);
      assert.equal(new URL(p.url()).searchParams.get('sprite'), item.name);
      assert.equal(await p.locator('#edit').getAttribute('href'), item.href);
      assert.equal(await p.locator('#single').getAttribute('href'), '../sheets/' + item.name + '/effect.png');
      await clear();
    }
  }
  if (!live) assert.equal(seen.size, 96);
  await p.locator('#set').selectOption('Wildlife');
  await p.locator('#trio').click();
  await frame(3);
  await p.waitForFunction(() => document.getElementById('live').value === '0');
  await p.locator('#repeat').click();
  await frame(3);
  assert.equal(await p.locator('#repeat').getAttribute('aria-pressed'), 'true');
  await clear();
  assert.equal(await p.locator('#repeat').getAttribute('aria-pressed'), 'false');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.goto(host + 'pixi/?sprite=environment-loop-windmill-realistic');
  await p.locator('body[data-ready=true]').waitFor();
  await frame(1);
  assert.equal(await p.locator('#name').innerText(), 'Windmill');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForFunction(() => document.getElementById('live').value === '0');
  assert.deepEqual(errors, []);
  console.log(
    live ? 'Hosted' : 'Local',
    seen.size,
    'different PNGs, all 16 sets, timed playback, concurrent copies, cleanup, shortcuts, reduced motion and 6 widths passed',
  );
} finally {
  await browser.close();
}
