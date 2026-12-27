// Exercise the downloaded bytes with an offline browser and a fresh file URL.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { mkdirSync, writeFileSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { resolve, join, dirname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
const dir = process.argv[3] ? resolve(process.argv[3]) : mkdtempSync(join(tmpdir(), 'tavlei-sprite-'));
const root = join(dir, 'Tavlei-FX-Sprites');
const files = unzipSync(readFileSync(process.argv[2] ?? 'out/Tavlei-FX-48-Sprites.zip'));
for (const [file, bytes] of Object.entries(files)) {
  const target = resolve(dir, file);
  assert.ok(target.startsWith(root + sep));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
}
const entries = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
const live = process.env.TEST_PAGES === '1';
const href = live
  ? 'https://tavlei.github.io/tavlei-fx/sprites/'
  : pathToFileURL(join(root, 'Open.html')).href;
const b = await chromium.launch({ args: ['--mute-audio'] });
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 946 },
    offline: !live,
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 179));
  });
  const ready = () => p.locator('#loading').waitFor({ state: 'hidden' });
  await p.goto(href);
  await ready();
  assert.equal(await p.locator('#grid button').count(), 48);
  assert.equal(await p.locator('#play').innerText(), 'Play');
  for (const width of [320, 375, 514, 840, 910, 1200, 1440]) {
    await p.setViewportSize({ width, height: width < 600 ? 810 : 940 });
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    );
    assert.ok(
      await p
        .locator('#grid button')
        .first()
        .evaluate((c) => c.clientHeight > c.clientWidth),
      'Collapsed cards at ' + width,
    );
    if (process.env.VISUAL) await p.screenshot({ path: 'out/flat-' + width + '.jpg', quality: 92 });
  }
  await p.locator('#find').fill('airship');
  assert.equal(await p.locator('#grid button:visible').count(), 1);
  await p.locator('#grid button:visible').click();
  await ready();
  assert.equal(await p.locator('#title').innerText(), 'Airship');
  await p.locator('#find').fill('not_an_effect');
  await p.locator('#clear').click();
  await p.locator('#filter').selectOption('Fireworks');
  assert.equal(await p.locator('#grid button:visible').count(), 6);
  await p.locator('#filter').selectOption('');
  // file:// canvases that draw local images are opaque to getImageData.
  // Compare the browser's actual raster output for every sheet instead.
  const images = new Set();
  await p.locator('#scene').selectOption('alpha');
  for (const row of live ? entries.filter((_, i) => i % 8 === 0) : entries) {
    await p.getByRole('button', { name: row.title, exact: true }).click();
    await ready();
    assert.equal(await p.locator('#title').innerText(), row.title);
    assert.equal(await p.locator('#png').getAttribute('href'), 'sheets/' + row.name + '/effect.png');
    assert.equal(await p.locator('#json').getAttribute('href'), 'sheets/' + row.name + '/effect.json');
    assert.equal(await p.locator('#mixer').getAttribute('href'), row.href);
    const capture = await p.locator('#view').screenshot();
    assert.ok(capture.length > 6500, row.slug);
    const key = capture.toString('base64');
    assert.ok(!images.has(key), row.slug);
    images.add(key);
  }
  await p.locator('#play').click();
  await p.waitForTimeout(241);
  await p.locator('#play').click();
  await p.locator('#seek').fill('17');
  assert.equal(await p.locator('#clock').innerText(), '17 / 36');
  await p.locator('#scene').selectOption('alpha');
  assert.ok(await p.locator('#land').isHidden());
  await p.locator('#view').click({ position: { x: 180, y: 182 } });
  await p.locator('#hint').waitFor({ state: 'hidden' });
  await p.keyboard.press('ArrowLeft');
  await ready();
  assert.deepEqual(errors, []);
  console.log(
    live ? 'Live sprite gallery passed' : '48 offline sprites passed',
    'with search, category filters, controls, click-to-place, frame maps and 7 widths',
  );
} finally {
  await b.close();
  if (!process.argv[3]) rmSync(dir, { recursive: true, force: true });
}
