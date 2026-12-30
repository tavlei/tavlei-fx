// Test a complete Pages directory under a subpath and the actual ZIP bytes.
import { chromium } from 'playwright';
import { resolve, sep, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { PNG } from 'pngjs';
import { assetsFor } from './fx-assets.mjs';
const dist = resolve(process.argv[2] ?? 'out');
const dir = process.argv[3] ? resolve(process.argv[3]) : mkdtempSync(join(tmpdir(), 'fx-mix-'));
const base = 'https://example.invalid/tavlei-fx/';
const validReview = existsSync(join(dist, 'preview/index.json'));
const live = process.env.TEST_PAGES === '1';
const root = live ? 'https://tavlei.github.io/tavlei-fx/' : base;
const issues = [];
const browser = await chromium.launch({
  args: ['--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=metal'],
});
function watch(p) {
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => issues.push(e.message.slice(0, 165)));
  p.on('console', (e) => {
    if (e.type() === 'error') issues.push(e.text().slice(0, 165));
  });
}
async function serve(p) {
  watch(p);
  if (!live)
    await p.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      let path = new URL(url).pathname.slice(new URL(base).pathname.length);
      if (path.endsWith('/')) path += 'index.html';
      if (path === 'preview/index.json' && !validReview) return route.fulfill({ json: [] });
      const abs = resolve(dist, path);
      if (!abs.startsWith(dist + sep) || !existsSync(abs)) {
        issues.push(path);
        return route.abort();
      }
      return route.fulfill({ path: abs });
    });
}
async function ready(p) {
  await p.waitForFunction(
    () =>
      document.querySelector('.track') &&
      !document.querySelector('.status') &&
      !document.querySelector('.toolbar > .solid').disabled,
  );
}
try {
  const p = await browser.newPage({
    viewport: { width: 1320, height: 940 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  });
  await serve(p);
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(s) {
          window.copied = s;
        },
      },
    }),
  );
  await p.goto(root + 'mix/');
  await ready(p);
  const button = (name) => p.getByRole('button', { name, exact: true });
  const tracks = p.locator('.track');
  const select = p.getByLabel('Choose a mix');
  const options = await select.locator('option').allTextContents();
  assert.ok(options.includes('Phoenix') && options.includes('Frost duel'));
  for (const n of options) {
    await select.selectOption({ label: n });
    await ready(p);
    assert.equal(await tracks.count(), 3);
    const slider = p.locator('.scrub');
    await slider.fill('1');
    await p.waitForFunction(() =>
      document.querySelector('.transport output').textContent.trim().startsWith('1.00'),
    );
    await slider.fill('0.25');
    await p.waitForFunction(() =>
      document.querySelector('.transport output').textContent.trim().startsWith('0.25'),
    );
    await button('Play').click();
    await button('Pause').click();
  }
  console.log(options.length, 'presets, motion reduction, playback and pause passed');
  await select.selectOption({ label: 'Frost duel' });
  await ready(p);
  const search = p.getByLabel('Search effects');
  const first = await tracks.nth(1).locator('.segment').boundingBox();
  await p.mouse.move(first.x + 4, first.y + 9);
  await p.mouse.down();
  await p.mouse.move(first.x + 57, first.y + 9, { steps: 6 });
  await p.mouse.up();
  await ready(p);
  const start = p.getByLabel('Start (s)');
  assert.ok(Number(await start.inputValue()) > 0.5);
  const previous = Number(await start.inputValue());
  await tracks.nth(1).locator('.segment').press('ArrowLeft');
  await ready(p);
  assert.ok(Math.abs(Number(await start.inputValue()) - previous + 0.1) < 1e-5);
  await start.fill('0.64');
  await start.blur();
  await p.getByLabel('Palette').selectOption('fire');
  await p.getByLabel('X (m)').fill('-0.24');
  await p.getByLabel('X (m)').blur();
  await ready(p);
  await button('Hide Snow').click();
  await ready(p);
  assert.equal(await p.locator('.track.muted').count(), 1);
  await button('Undo').click();
  await ready(p);
  assert.equal(await p.locator('.track.muted').count(), 0);
  await button('Redo').click();
  await ready(p);
  await button('Show Snow').click();
  await ready(p);
  await search.fill('no_match_test');
  await button('Reset filters').click();
  const extra = options.includes('Moon garden')
    ? 'environment_loop/fountain/realistic'
    : 'aura/wings/realistic';
  await search.fill(extra);
  await button('Add ' + extra).click();
  await ready(p);
  await search.fill('projectile/orb/toon');
  for (let i = 0; i < 2; i++) {
    await button('Add projectile/orb/toon').click();
    await ready(p);
  }
  assert.equal(await tracks.count(), 6);
  assert.ok(await button('Add projectile/orb/toon').isDisabled());
  for (let i = 0; i < 2; i++) {
    await tracks.last().locator('.remove').click();
    await ready(p);
  }
  await p.getByLabel('Preview scene').selectOption('harbor');
  await ready(p);
  await button('Copy link').click();
  const share = await p.evaluate(() => window.copied);
  assert.equal(share, p.url());
  await p.reload();
  await ready(p);
  assert.equal(await tracks.count(), 4);
  assert.equal(await p.getByLabel('Preview scene').inputValue(), 'harbor');
  assert.ok(new URL(share).searchParams.getAll('fx').includes('projectile/orb/toon,fire,0.64,-0.24,0,0'));
  for (const width of [320, 390, 654, 899, 1230]) {
    await p.setViewportSize({ width, height: 800 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  console.log('Drag, edit, palette, undo, mute, layer cap, share, reload and five widths passed');
  const shot = p.getByRole('button', { name: 'Sprite sheet' });
  const dialog = p.getByRole('dialog');
  const saveSprites = dialog.getByRole('button', { name: 'Save sprites' });
  await shot.click();
  await p.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await p.setViewportSize({ width: 320, height: 720 });
  await shot.click();
  await p.waitForFunction(() => document.querySelector('dialog[open] .solid:not(:disabled)'));
  assert.equal(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth), true);
  assert.equal(await dialog.getByLabel('Frame count').inputValue(), '6');
  await dialog.getByLabel('Frame count').selectOption('4');
  await p.waitForFunction(() => document.querySelector('dialog[open] .solid:not(:disabled)'));
  await dialog.getByLabel('Frame size').selectOption('128');
  await p.waitForFunction(() => document.querySelector('dialog[open] .solid:not(:disabled)'));
  await dialog.getByLabel('Preview background').selectOption('ink');
  await dialog.getByLabel('Sprite frame').fill('5');
  const spriteDownload = p.waitForEvent('download');
  await saveSprites.click();
  const spriteZip = unzipSync(readFileSync(await (await spriteDownload).path()));
  const sheet = PNG.sync.read(Buffer.from(spriteZip['effect.png']));
  const manifest = JSON.parse(strFromU8(spriteZip['effect.json']));
  assert.equal(sheet.width, 512);
  assert.equal(sheet.height, 512);
  assert.equal(Object.keys(manifest.frames).length, 16);
  assert.equal(manifest.meta.image, 'effect.png');
  assert.deepEqual(manifest.animations.effect, Object.keys(manifest.frames));
  const alpha = sheet.data.filter((c, i) => i % 4 === 3);
  assert.ok(alpha.includes(0) && alpha.some((v) => v > 165) && alpha.some((v) => v > 4 && v < 160));
  assert.ok(
    alpha.filter((v) => v === 0).length > alpha.length * 0.15,
    'The full stage leaked into the sheet',
  );
  mkdirSync(join(dir, 'sprite'), { recursive: true });
  for (const file of [
    'effect.png',
    'effect.json',
    'pixi.mjs',
    'Preview.html',
    'README.md',
    'LICENSE.txt',
    'DEPENDENCIES.txt',
  ]) {
    assert.ok(spriteZip[file]?.length);
    writeFileSync(join(dir, 'sprite', file), spriteZip[file]);
  }
  const flat = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  watch(flat);
  await flat.goto(pathToFileURL(join(dir, 'sprite', 'Preview.html')).href);
  await flat.getByRole('button', { name: 'Play', exact: true }).click();
  await flat.getByRole('button', { name: 'Pause', exact: true }).click();
  await flat.getByRole('button', { name: 'Next frame' }).click();
  assert.equal(await flat.locator('canvas').evaluate((el) => el.width), 128);
  await flat.close();
  const intendedMs = Object.values(manifest.frames).reduce((sum, f) => sum + f.duration, 0);
  for (const skin of ['ink', 'paper']) {
    await dialog.getByLabel('Preview background').selectOption(skin);
    const pendingGif = p.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Save GIF' }).click();
    const download = await pendingGif;
    assert.equal(download.suggestedFilename(), 'tavlei-fx-128px.gif');
    const gifBytes = readFileSync(await download.path());
    assert.equal(gifBytes.subarray(0, 6).toString(), 'GIF89a');
    writeFileSync(join(dir, 'sprite', skin + '.gif'), gifBytes);
    const decoded = await p.evaluate(async (data) => {
      const decoder = new ImageDecoder({
        type: 'image/gif',
        data: Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
      });
      try {
        await decoder.tracks.ready;
        const track = decoder.tracks.selectedTrack;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        let ms = 0,
          sum = new Set(),
          corner;
        for (let index = 0; index < track.frameCount; index++) {
          const { image } = await decoder.decode({ frameIndex: index });
          if (image.displayWidth !== 128 || image.displayHeight !== 128) throw Error('Wrong GIF dimensions');
          ms += image.duration / 1000;
          ctx.drawImage(image, 0, 0);
          const pixels = ctx.getImageData(0, 0, 128, 128).data;
          if (index === 0) corner = pixels[0];
          sum.add(pixels.reduce((s, v) => s + v, 0));
          image.close();
        }
        return [track.frameCount, track.repetitionCount === Infinity, ms, sum.size, corner];
      } finally {
        decoder.close();
      }
    }, gifBytes.toString('base64'));
    assert.equal(decoded[0], 16);
    assert.equal(decoded[1], true);
    assert.ok(Math.abs(decoded[2] - intendedMs) <= 6);
    assert.ok(decoded[3] > 5);
    assert.ok(skin === 'paper' ? decoded[4] > 194 : decoded[4] < 68);
  }
  assert.equal(await dialog.getByLabel('Sprite frame').inputValue(), '5');
  let cancelled = false;
  const unexpected = () => {
    cancelled = true;
  };
  p.on('download', unexpected);
  await dialog.getByRole('button', { name: 'Save GIF' }).click();
  await p.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await p.waitForTimeout(410);
  p.off('download', unexpected);
  assert.ok(!cancelled);
  console.log('Looping GIF files decoded at both backgrounds, timing and cancellation passed');
  await shot.click();
  await dialog.getByRole('button', { name: 'Close' }).click();
  console.log(
    'Transparent sprite ZIP, alpha, frame map, cancellation, phone layout and offline flipbook passed',
  );
  const pending = p.waitForEvent('download');
  await button('Download ZIP').click();
  const zip = await pending;
  const bytes = unzipSync(readFileSync(await zip.path()));
  const project = join(dir, 'tavlei-mix');
  for (const [name, data] of Object.entries(bytes)) {
    const path = resolve(dir, name);
    assert.ok(path.startsWith(project + sep));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
  }
  const score = JSON.parse(strFromU8(bytes['tavlei-mix/score.json']));
  assert.equal(score.setting, 'harbor');
  assert.equal(score.layers.length, 4);
  assert.equal(score.layers[1].element, 'fire');
  for (const l of score.layers)
    for (const file of assetsFor(l.fx)) {
      const key = 'tavlei-mix/public/assets/' + file;
      assert.ok(bytes[key]?.length && bytes[key + '.provenance.json']?.length);
    }
  assert.ok(bytes['tavlei-mix/Player.svelte']?.length > 400);
  const off = await browser.newPage({
    offline: true,
    reducedMotion: 'reduce',
    viewport: { width: 370, height: 750 },
  });
  watch(off);
  await off.goto(pathToFileURL(join(project, 'Play.html')).href);
  await off.getByRole('button', { name: 'Play', exact: true }).click();
  await off.waitForTimeout(514);
  await off.getByRole('button', { name: 'Pause', exact: true }).click();
  assert.equal(await off.locator('p').count(), 0);
  assert.ok(await off.locator('canvas').evaluate((e) => e.width >= 310));
  console.log('Offline four-layer ZIP passed', Object.keys(bytes).length, 'files');
  if (validReview && !live) {
    const index = JSON.parse(readFileSync(join(dist, 'preview/index.json'), 'utf8'));
    for (const item of index.filter(row => ['Wildflight', 'Footfalls', 'Woodcut', 'Reveals', 'Caravan', 'Switches', 'Seafront', 'Sentries', 'Patrol', 'Festival', 'Upgrades', 'Transit', 'Traps'].includes(row.collection))) {
      await p.goto(root + 'preview/?fx=' + encodeURIComponent(item.slug));
      await p.locator('#play').waitFor();
      await p.locator('#mixer').click();
      await ready(p);
      assert.equal(await tracks.count(), 1);
      const [download] = await Promise.all([p.waitForEvent('download'), button('Download ZIP').click()]);
      const pack = unzipSync(readFileSync(await download.path()));
      const exported = JSON.parse(strFromU8(pack['tavlei-mix/score.json']));
      assert.equal(exported.layers.length, 1);
      const { fx } = exported.layers[0];
      assert.equal(fx.id + '/' + fx.style, item.slug);
      const paths = [...assetsFor(fx)];
      const counts = {
        Wildflight: 5, Footfalls: 2, Woodcut: item.variant === 'apple_fall' ? 4 : 3,
        Traps: item.variant === 'twin_bumpers' ? 2 : 3,
        Transit: { maple_drawbridge: 3, sun_turntable: 5, pine_tram: 4, quarry_lift: 4 }[item.variant],
        Upgrades: { harbor_beacon: 4, lily_spring: 6, clock_hall: 5, sky_harbor: 5 }[item.variant],
        Festival: { waffle_roost: 5, snow_cone: 6, panda_steamer: 5, popcorn_parade: 7 }[item.variant],
        Patrol: { clack_crab: 3, puffer_blimp: 5, spring_ram: 4, copper_snail: 4 }[item.variant],
        Sentries: { koi_spout: 3, acorn_sling: 4, prism_spire: 3, storm_belfry: 4 }[item.variant],
        Seafront: {
          raise_shell_opera: 5, shell_opera_fall: 6, raise_crab_cannery: 8, crab_cannery_burst: 9,
          raise_whale_dock: 10, whale_dock_breach: 11, raise_tide_clock: 9, tide_clock_shatter: 10,
        }[item.variant],
        Switches: { finch_lever: 6, lily_plate: 5, sun_mirror: 4, owl_door: 4 }[item.variant],
        Caravan: { ridge_tent: 5, orchard_cart: 4, cuckoo_tower: 6, moon_stage: 6 }[item.variant],
        Reveals: { coin_coffer: 3, lotus_geode: 3, sun_shrine: 6, mimic_snap: 4 }[item.variant],
      };
      assert.equal(paths.filter(file => file.endsWith('.mesh.json')).length, counts[item.collection]);
      for (const file of paths) {
        const path = 'tavlei-mix/public/assets/' + file;
        assert.ok(pack[path]?.length && pack[path + '.provenance.json']?.length);
      }
      console.log('Verified the gallery link and mixer export for', item.slug);
    }
  }
  await p.close();
  await off.close();
  const fallback = await browser.newPage({ viewport: { width: 335, height: 875 } });
  await serve(fallback);
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(root + 'mix/?fx=../../bad,fire,0,0,0,0');
  await fallback.getByText(/Live preview needs WebGL/).waitFor();
  assert.equal(await fallback.locator('.track').count(), 3);
  await fallback.waitForFunction(() => !document.querySelector('.toolbar > .solid').disabled);
  assert.deepEqual(issues, []);
  console.log('Invalid selection and WebGL fallback passed');
} finally {
  await browser.close();
  if (!process.argv[3]) rmSync(dir, { recursive: true, force: true });
}
