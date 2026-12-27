// Tests the ZIP a visitor actually receives. Requires a completed previews build.
import { assetsFor } from './fx-assets.mjs';
import { chromium } from 'playwright';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const root = process.argv[2] ?? 'out/preview';
const rows = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
const target = process.argv[3] ? resolve(process.argv[3]) : mkdtempSync(join(tmpdir(), 'tavlei-study-'));
const base = 'https://example.invalid/tavlei-fx/preview/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const ctx = await browser.newContext({
    viewport: { width: 375, height: 720 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const issues = [];
  const watch = (p) => {
    p.setDefaultTimeout(12500);
    p.on('pageerror', (e) => issues.push(e.message.slice(0, 240)));
    p.on('console', (msg) => {
      if (msg.type() === 'error') issues.push(msg.text().slice(0, 240));
    });
  };
  watch(page);
  let failExport = false;
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(new URL(base).pathname.length) || 'index.html';
    if (!url.href.startsWith(base) || !/^[a-zA-Z0-9._/-]+$/.test(file) || file.includes('..'))
      throw Error(url.href);
    if (failExport && file === 'kit/scene.js') return route.fulfill({ status: 503 });
    return route.fulfill({ path: join(root, file) });
  });
  const picks = new Set([
    rows[0],
    rows.find((r) => r.hasMesh),
    ...['one_shot', 'loop', 'compound'].map((lc) => rows.find((r) => r.lifecycle === lc)),
    rows.find((r) => r.style === 'realistic'),
    rows.find((r) => r.variant === 'prism'),
  ]);
  for (const row of picks) {
    if (!row) continue;
    const slug = row.slug;
    await page.goto(base + '?fx=' + encodeURIComponent(slug));
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#download').click()]);
    const expected = 'tavlei-' + slug.replaceAll('/', '-').replaceAll('_', '-');
    assert.equal(download.suggestedFilename(), expected + '.zip');
    const parts = unzipSync(readFileSync(await download.path()));
    const read = (name) => strFromU8(parts[expected + '/' + name]);
    const fx = JSON.parse(read('effect.json'));
    assert.equal(fx.id + '/' + fx.style, slug);
    assert.ok(read('README.md').includes(row.source));
    assert.equal(JSON.parse(read('package.json')).name, expected);
    assert.ok(!read('runtime.js').includes('/Users/'));
    assert.ok(read('Play.html').includes('zod-license.txt'));
    const needed = new Set(assetsFor(fx));
    for (const path of needed) {
      const asset = expected + '/public/assets/' + path;
      assert.ok(parts[asset]?.length > 10);
      assert.ok(parts[asset + '.provenance.json']?.length > 10);
    }
    assert.equal(
      Object.keys(parts).filter((k) => k.endsWith('.png') || k.endsWith('.mesh.json')).length,
      needed.size,
    );
    for (const [path, bytes] of Object.entries(parts)) {
      assert.ok(path.startsWith(expected + '/') && !path.includes('..') && !path.includes('\\'));
      const dest = join(target, path);
      mkdirSync(join(dest, '..'), { recursive: true });
      writeFileSync(dest, bytes);
    }
    const offline = await ctx.newPage();
    watch(offline);
    const network = [];
    offline.on('request', (r) => {
      if (/^https?:/.test(r.url())) network.push(r.url());
    });
    await offline.goto(pathToFileURL(join(target, expected, 'Play.html')).href);
    try {
      await offline.locator('canvas:not([hidden])').waitFor();
      assert.equal(await offline.locator('#play').textContent(), 'Play');
      assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth), 375);
      assert.equal(await offline.locator('#hit').isVisible(), row.lifecycle === 'compound');
      if (row.lifecycle === 'compound') await offline.locator('#hit').click();
      if (Object.keys(fx.elements).length > 1) await offline.locator('#element').selectOption({ index: 1 });
      await offline.locator('#restart').click();
      assert.equal(await offline.locator('#play').textContent(), 'Pause');
      await offline.locator('#play').click();
      assert.equal(await offline.locator('#play').textContent(), 'Play');
      assert.deepEqual(network, []);
      assert.deepEqual(issues, []);
    } catch (e) {
      console.error(slug, issues, (await offline.locator('#status').innerText()).slice(0, 150));
      throw e;
    } finally {
      await offline.close();
    }
    console.log('Offline player and editable ZIP passed', slug);
  }
  failExport = true;
  await page.locator('#download').click();
  await page.locator('#export-status').filter({ hasText: 'Download failed' }).waitFor();
  assert.ok(await page.locator('#download').isEnabled());
} finally {
  await browser.close();
  if (!process.argv[3]) rmSync(target, { recursive: true, force: true });
}
