// Load both the standalone download and the hosted gallery. Do not
// rely on a bundler or a development server to make the files work.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, sep, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { PNG } from 'pngjs';
const tmp = mkdtempSync(resolve(tmpdir(), 'tavlei-markers-'));
const live = process.env.TEST_PAGES === '1';
const root = resolve(tmp, 'Tavlei-FX-Markers');
const data = unzipSync(readFileSync(process.argv[2] ?? 'out/Tavlei-FX-24-Markers.zip'));
const b = await chromium.launch({ args: ['--mute-audio'] });
try {
  for (const [name, bytes] of Object.entries(data)) {
    const target = resolve(tmp, name);
    assert.ok(target.startsWith(root + sep));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  const rows = JSON.parse(readFileSync(resolve(root, 'index.json'), 'utf8'));
  const p = await b.newPage({ offline: !live, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (!r.ok()) errors.push(r.url());
  });
  const start = live
    ? 'https://tavlei.github.io/tavlei-fx/sprites/markers/'
    : pathToFileURL(resolve(root, 'index.html')).href;
  await p.goto(start + '#map-pin');
  assert.equal(rows.length, 24);
  assert.equal(await p.locator('#markers button').count(), 24);
  assert.equal(await p.locator('#name').innerText(), 'Map pin');
  const state = () => p.locator('#zoom').evaluate((el) => getComputedStyle(el).animationPlayState);
  assert.equal(await state(), 'paused');
  await p.locator('#play').click();
  assert.equal(await state(), 'running');
  await p.locator('#play').click();
  assert.equal(await state(), 'paused');
  await p.locator('#tone').click();
  assert.equal(await p.locator('#tone').getAttribute('aria-pressed'), 'true');
  await p.locator('#tone').click();
  for (const width of [320, 375, 540, 772, 912, 1176, 1440]) {
    await p.setViewportSize({ width, height: width > 810 ? 1000 : 816 });
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    );
    if (process.env.VISUAL && [375, 1440].includes(width))
      await p.screenshot({ path: 'out/markers-' + width + '.jpg', quality: 92 });
  }
  const renders = new Set();
  for (const item of rows) {
    const dir = resolve(root, item.id);
    const atlas = JSON.parse(readFileSync(resolve(dir, 'effect.json'), 'utf8'));
    assert.equal(atlas.meta.image, 'effect.png');
    assert.equal(atlas.animations.effect.length, 16);
    const png = PNG.sync.read(readFileSync(resolve(dir, 'effect.png')));
    assert.equal(png.width, 768);
    assert.equal(png.height, 768);
    let ms = 0;
    for (const [i, key] of atlas.animations.effect.entries()) {
      const { duration, frame } = atlas.frames[key];
      assert.deepEqual(frame, { x: (i % 4) * 192, y: Math.floor(i / 4) * 192, w: 192, h: 192 });
      ms += duration;
      assert.equal(png.data[(frame.y * 768 + frame.x) * 4 + 3], 0);
      assert.ok(png.data[((frame.y + 96) * 768 + frame.x + 96) * 4 + 3] > 244);
    }
    assert.equal(ms, item.ms);
    await p.getByRole('button', { name: item.title, exact: true }).click();
    assert.equal(await p.locator('#name').innerText(), item.title);
    assert.equal(new URL(p.url()).hash, '#' + item.id);
    assert.equal(await p.locator('#png').getAttribute('href'), './' + item.id + '/effect.png');
    assert.equal(await p.locator('#json').getAttribute('href'), './' + item.id + '/effect.json');
    assert.equal(new URL(await p.locator('#demo').getAttribute('href')).searchParams.get('fx'), item.slug);
    assert.ok((await p.locator('#snippet').inputValue()).includes('tavlei-' + item.id + '"'));
    const duration = await p
      .locator('#zoom')
      .evaluate((e) => e.getAnimations()[0].effect.getTiming().duration);
    assert.equal(duration, item.ms);
    const img = await p.locator('#zoom').screenshot();
    assert.ok(img.length > 2100, item.id);
    renders.add(img.toString('base64'));
  }
  assert.equal(renders.size, 24);
  // Verify every step including the transition to the next row.
  const offsets = await p.locator('#zoom').evaluate((el) => {
    const anim = el.getAnimations()[0];
    const ms = anim.effect.getTiming().duration;
    return Array.from({ length: 17 }, (_, i) => {
      anim.currentTime = ((i + 0.1) * ms) / 16;
      const s = getComputedStyle(el);
      return [s.backgroundPositionX, s.backgroundPositionY].map((x) => Math.round(parseFloat(x) * 0.03));
    });
  });
  assert.deepEqual(
    offsets,
    Array.from({ length: 17 }, (_, i) => [i % 4, Math.floor(i / 4) % 4]),
  );
  assert.deepEqual(errors, []);
  console.log(
    live ? 'Hosted' : 'Offline',
    renders.size,
    'markers, CSS timing, motion preference, links, 384 frames and seven viewports passed',
  );
} finally {
  await b.close();
  rmSync(tmp, { recursive: true, force: true });
}
