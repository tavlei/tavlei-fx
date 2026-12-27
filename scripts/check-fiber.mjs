// From repo root after npm run fiber:starter -- out/rune, then npm install and npm run build inside it.
// Serve from a subdirectory like GitHub Pages, including the package texture.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const folder = process.argv[2] ?? 'out/rune/dist';
const base = 'https://test.invalid/tavlei-fx/fiber/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 820, height: 626 } });
  const failed = [];
  let texture = false;
  page.on('pageerror', (e) => failed.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') failed.push(e.text().slice(0, 180));
  });
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    const name = url.slice(base.length) || 'index.html';
    if (!url.startsWith(base) || !/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(html|css|js|png)$/.test(name)) {
      failed.push(url);
      return route.abort();
    }
    if (name.endsWith('/frost_flake.png')) texture = true;
    return route.fulfill({ path: join(folder, name) });
  });
  await page.goto(base);
  const score = page.getByRole('progressbar');
  await page.getByText(/Match the rune/).waitFor();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  await page.keyboard.press('2');
  await page.getByText(/Blocked\. Try/).waitFor();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  for (let i = 0; i < 9; i++) {
    const spell = await page.locator('.controls strong').textContent();
    await page.getByRole('button', { name: 'Cast ' + spell }).click();
    await page.waitForFunction(
      (value) => document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow') === value,
      String(i + 1),
    );
  }
  assert.match(await page.getByRole('status').innerText(), /1 blocked/);
  await page.getByRole('button', { name: 'Play again' }).click();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [820, 395],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(
      await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('header a, .score, .spells button, footer a')]
          .map((el) => el.getBoundingClientRect())
          .filter((b) => b.width && b.height);
        return boxes.every(
          (b, i) =>
            b.top >= 0 &&
            b.bottom <= innerHeight &&
            b.left >= 0 &&
            b.right <= innerWidth &&
            boxes
              .slice(0, i)
              .every((o) => o.left >= b.right || o.top >= b.bottom || o.right <= b.left || o.bottom <= b.top),
        );
      }),
      'controls overlap at ' + width + 'x' + height,
    );
  }
  // A fresh mount should retain the best time and use just one canvas.
  await page.reload();
  await page.getByText(/Best .* s/).waitFor();
  const count = await page.locator('canvas').count();
  assert.equal(count, 1);
  assert.ok(texture);
  assert.deepEqual(failed, []);
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  await page.reload();
  await page.getByRole('alert').waitFor();
  assert.equal(await page.locator('canvas').count(), 0);
  assert.equal(await page.locator('.get').count(), 1);
  console.log(
    'Rune Break: blocked cast, nine hits, texture, replay, five sizes, reduced motion, storage and WebGL fallback passed.',
  );
} finally {
  await browser.close();
}
