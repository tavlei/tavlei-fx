import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, sep } from 'node:path';
const live = process.env.TEST_PAGES === '1';
const host = 'https://tavlei.github.io/tavlei-fx/steps/';
const dir = resolve('out/steps');
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const ctx = await browser.newContext({
    viewport: { width: 1320, height: 860 },
    reducedMotion: 'reduce',
    hasTouch: true,
  });
  if (!live)
    await ctx.route('https://**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(host)) return route.abort();
      const path = resolve(dir, url.split(/[?#]/)[0].slice(host.length) || 'index.html');
      if (!path.startsWith(dir + sep) || !existsSync(path)) return route.abort();
      return route.fulfill({ path });
    });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 172));
  });
  page.setDefaultTimeout(live ? 24000 : 9500);
  const action = page.locator('.start');
  const cue = page.locator('.caption strong');
  async function open(url) {
    await page.goto(url);
    await page
      .getByText('Preview', { exact: true })
      .waitFor()
      .catch((e) => {
        console.error(errors);
        throw e;
      });
    assert.equal(await page.locator('option').count(), 24);
  }

  // Advance the real animation loop on a deterministic time base. Look up
  // target coordinates from the public images independently of the game.
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:10Z'));
  await open(host + '?spell=blast_grid');
  assert.equal(await page.locator('select').inputValue(), 'blast_grid');
  const canvas = page.locator('canvas');
  const patterns = await page.locator('option').evaluateAll((options) => options.map((o) => o.value));
  const shapes = new Set();
  for (const key of patterns) {
    await page.selectOption('#spell', key);
    assert.ok((await page.locator('.caption a').getAttribute('href')).includes(key));
    shapes.add(await canvas.evaluate((c) => c.toDataURL('image/jpeg', 0.15).slice(-16000)));
  }
  assert.equal(shapes.size, 24);
  await page.selectOption('#spell', 'blast_grid');
  await action.click();
  await page.clock.runFor(64);
  assert.equal(await cue.innerText(), 'Safe');
  await page.keyboard.down('ArrowLeft');
  await page.clock.runFor(270);
  await page.keyboard.up('ArrowLeft');
  assert.equal(await cue.innerText(), 'Move!');
  await page.keyboard.press('Escape');
  const bar = () => page.locator('.timer div').evaluate((el) => el.style.transform);
  const paused = await bar();
  await page.clock.runFor(3300);
  assert.equal(await bar(), paused);
  await page.keyboard.press('Escape');
  await page.clock.runFor(1472);
  assert.equal(await page.locator('.hearts .empty').count(), 1);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  assert.equal(await cue.innerText(), 'Paused');
  await page.locator('.reset').click();
  for (const [width, height] of [
    [320, 640],
    [820, 720],
    [1280, 832],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const box = await canvas.boundingBox();
    assert.ok(Math.abs(box.width - box.height) < 1 && box.width >= 260);
  }
  await page.locator('input').check();
  async function run(hit, count) {
    await action.tap();
    const known = new Set();
    for (let i = 0; i < count; i++) {
      const href = decodeURIComponent(await page.locator('.caption a').getAttribute('href'));
      const key = href.split('/').at(-2);
      assert.ok(patterns.includes(key) && !known.has(key));
      known.add(key);
      const point = await page.evaluate(
        async ([name, hit]) => {
          const sheet = new Image();
          sheet.src = './' + name + '.png';
          await sheet.decode();
          const c = document.createElement('canvas');
          c.width = c.height = 192;
          const ctx = c.getContext('2d');
          ctx.drawImage(sheet, -960, -576);
          const data = ctx.getImageData(0, 0, 192, 192).data;
          const points = [];
          for (let y = 13; y < 179; y += 3)
            for (let x = 13; x < 179; x += 3) {
              if (
                [-3, 0, 3].every((v) =>
                  [-3, 0, 3].every((u) => data[((y + v) * 192 + x + u) * 4 + 3] > 80 === hit),
                )
              )
                points.push([x, y]);
            }
          points.sort(([a, b], [x, y]) => Math.hypot(a - 96, b - 96) - Math.hypot(x - 96, y - 96));
          return points[0].map((z) => (z + 0.5) / 192);
        },
        [key, hit],
      );
      const box = await canvas.boundingBox();
      await page.touchscreen.tap(box.x + box.width * point[0], box.y + box.height * point[1]);
      for (let n = 0; n < 50; n++) {
        await page.clock.runFor(117);
        if (!['Move!', 'Safe'].includes(await cue.innerText())) break;
      }
      const reaction = await cue.innerText();
      assert.equal(
        reaction,
        i === count - 1 ? (hit ? 'Caught!' : 'Escaped!') : hit ? 'Hit!' : 'Dodged!',
        key,
      );
      if (i !== count - 1) await page.clock.runFor(594);
    }
  }
  await run(true, 3);
  await run(false, 12);
  assert.equal(await page.locator('.hearts .empty').count(), 0);
  if (!live) {
    const standalone = resolve('out/offline-steps/Play.html');
    if (!existsSync(standalone)) throw Error('Unzip the game into out/offline-steps first');
    await ctx.setOffline(true);
    await open(pathToFileURL(standalone).href);
    await action.click();
    await page.clock.runFor(500);
    assert.ok(['Move!', 'Safe'].includes(await cue.innerText()));
  }
  assert.deepEqual(errors, []);
  console.log(
    'Spellstep passed all 24 masks, 4 viewports, keyboard, touch, pause, loss and full win',
    live ? 'on Pages' : 'including offline startup',
  );
} finally {
  await browser.close();
}
