import { chromium } from 'playwright';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { unzipSync } from 'three/addons/libs/fflate.module.js';

const source = process.argv[2] ?? 'out/rune-press';
const read = (name) => readFileSync(join(source, name));
const base = 'https://runes.invalid/fiber/press/';
const content = unzipSync(read('Rune-Break-Press.zip'));
assert.equal(Object.keys(content).length, 10);
for (const [file, b] of Object.entries(content)) {
  assert.match(file, /^Rune-Break-Press\/[\w.-]+$/);
  const name = file.split('/').pop();
  assert.deepEqual(
    Buffer.from(b),
    name === 'LICENSE.txt'
      ? readFileSync('LICENSE')
      : name === 'README.md'
        ? readFileSync('examples/fiber/press/README.md')
        : read(name),
  );
}
const b = await chromium.launch({ args: ['--mute-audio'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 850 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (route) => {
    const url = route.request().url();
    const name = url.slice(base.length) || 'index.html';
    if (
      !url.startsWith(base) ||
      !/^[\w.-]+$/.test(name) ||
      name.includes('..') ||
      !existsSync(join(source, name))
    ) {
      errors.push(url);
      return route.abort();
    }
    return route.fulfill({ path: join(source, name) });
  });
  await p.goto(base);
  for (const width of [320, 375, 444, 768, 1110, 1280]) {
    await p.setViewportSize({ width, height: 860 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  }
  const links = await p.locator('a').evaluateAll((a) => a.map((l) => l.getAttribute('href')));
  for (const file of links.filter((href) => /^[a-z0-9-]+\.(jpg|mp4|zip)$/i.test(href)))
    assert.ok(read(file).length > 10000);
  assert.ok(links.includes('../?seal=5&lang=ja'));
  assert.ok(links.includes('Rune-Break-Press.zip'));
  assert.ok(links.includes('https://github.com/tavlei/tavlei-fx/tree/main/examples/fiber'));
  const sizes = await p.locator('img').evaluateAll((imgs) =>
    Promise.all(
      imgs.map(async (img) => {
        img.loading = 'eager';
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      }),
    ),
  );
  assert.equal(sizes.length, 4);
  for (const pair of sizes) assert.deepEqual(pair, [1440, 810]);
  assert.ok(await p.locator('video').evaluate((v) => v.muted && !v.autoplay));
  if (await p.locator('video').evaluate((v) => !!v.canPlayType('video/mp4; codecs="avc1.64001f"'))) {
    const duration = await p.locator('video').evaluate(
      (v) =>
        new Promise((done, fail) => {
          v.onloadedmetadata = () => done(v.duration);
          v.onerror = () => fail(Error('video failed'));
          v.preload = 'auto';
          v.load();
        }),
    );
    assert.ok(Math.abs(duration - 11.5) < 0.05);
  }
  if (process.env.VISUAL) {
    for (const width of [1280, 390]) {
      await p.setViewportSize({ width, height: width === 1280 ? 840 : 810 });
      await p.screenshot({ path: 'out/rune-press-' + width + '.jpg', quality: 88 });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Press downloads, sources, page links, four images, six sizes and muted player passed.');
} finally {
  await b.close();
}
