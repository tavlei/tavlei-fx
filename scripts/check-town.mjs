// Check the delivered map without a server and compare each exported GLB
// with the version consumed by the scene.
import { chromium } from 'playwright';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { strict as assert } from 'node:assert';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { mkdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
const dir = process.argv[2] ?? 'out/town',
  filename = process.argv[3] ?? 'out/Tavlei-FX-96-Dioramas.zip';
const files = unzipSync(readFileSync(filename));
const prefix = 'Tavlei-FX-96-Dioramas/';
const tmp = mkdtempSync(join(tmpdir(), 'Tavlei town '));
const rows = JSON.parse(readFileSync(join(dir, 'models.json')));
assert.equal(rows.length, 96);
function validate(row) {
  const data = Buffer.from(files[prefix + row.file]);
  assert.equal(data.toString('ascii', 0, 4), 'glTF');
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  const offset = data.readUInt32LE(12) + 20;
  assert.equal(data.toString('ascii', 16, 20), 'JSON');
  const doc = JSON.parse(data.toString('utf8', 20, offset));
  assert.equal(doc.asset.extras.effect, row.slug);
  assert.ok(!doc.buffers[0].uri);
  assert.equal(data.readUInt32LE(offset + 4), 0x004e4942);
  assert.equal(data.length, offset + 8 + data.readUInt32LE(offset));
  assert.equal(doc.meshes.length, 2);
  assert.equal(doc.nodes.length, 2);
  assert.equal(doc.images.length, row.inputs.length - 2);
  assert.ok(doc.images.every((img) => !img.uri && img.mimeType === 'image/png'));
  for (const file of row.inputs) {
    const record = JSON.parse(strFromU8(files[prefix + 'Provenance/' + file + '.provenance.json']));
    assert.equal(record.output_licence, 'CC0-1.0');
  }
  const animation = doc.animations[0];
  assert.equal(animation.name, 'Loop');
  assert.deepEqual(
    animation.channels.map((c) => c.target.path),
    ['translation', 'rotation'],
  );
  const samples = (index) => {
    const a = doc.accessors[index],
      v = doc.bufferViews[a.bufferView];
    const from = offset + 8 + v.byteOffset;
    assert.equal(v.byteLength % 4, 0);
    return Array.from({ length: v.byteLength / 4 }, (_, k) => data.readFloatLE(from + 4 * k));
  };
  let varies = false;
  for (const [i, channel] of animation.channels.entries()) {
    assert.equal(channel.target.node, 1);
    const sampler = animation.samplers[channel.sampler];
    const times = samples(sampler.input),
      values = samples(sampler.output);
    const width = i === 0 ? 3 : 4;
    assert.equal(times.length * width, values.length);
    assert.equal(times[0], 0);
    assert.ok(Math.abs(times.at(-1) - row.duration) < 0.00001);
    assert.ok(times.every((t, k) => !k || t > times[k - 1]));
    assert.ok(values.every(Number.isFinite));
    const first = values.slice(0, width),
      last = values.slice(-width);
    if (i === 0) assert.deepEqual(first, last);
    else assert.ok(Math.abs(first.reduce((a, b, j) => a + b * last[j], 0)) > 0.99999);
    varies ||= values.some((v, j) => Math.abs(v - first[j % width]) > 1e-4);
  }
  assert.ok(varies, row.slug);
}
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  for (const [path, data] of Object.entries(files)) {
    assert.ok(path.startsWith(prefix) && !path.includes('..') && /^[\w./-]+$/.test(path));
    const file = join(tmp, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  }
  rows.forEach(validate);
  const errors = [];
  const start = pathToFileURL(join(tmp, prefix, 'Open.html')).href;
  const ctx = await browser.newContext({
    offline: true,
    acceptDownloads: true,
    reducedMotion: 'reduce',
    viewport: { width: 1280, height: 780 },
  });
  ctx.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push(req.url());
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120));
  });
  page.setDefaultTimeout(15000);
  await page.goto(start);
  await page.locator('#save:enabled').waitFor();
  assert.equal(await page.innerText('#motion'), 'Play');
  assert.ok(await page.locator('#message').isHidden());
  for (const key of ['Wonders', 'Crossings', 'Guilds', 'Outpost']) {
    await page.locator('button[data-region="' + key + '"]').click();
    await page.locator('button[data-region="' + key + '"][aria-pressed="true"]').waitFor();
    await page.locator('#save:enabled').waitFor();
    const selected = rows.filter((row) => row.collection === key);
    assert.equal(selected.length, 24);
    const snapshot = await page.evaluate((k) => window.tavleiTown[k].map((row) => row.file), key);
    assert.deepEqual(
      snapshot,
      selected.map((r) => r.file),
    );
    const count = await page.evaluate((k) => window.tavleiTown[k].length, key);
    for (let i = 0; i < count; i++) {
      const row = selected[i];
      const href = new URL(await page.getAttribute('#full', 'href'));
      assert.equal(href.searchParams.get('fx'), row.slug);
      assert.equal(href.searchParams.get('set'), key);
      if (i === 1 || process.argv.includes('--all')) {
        assert.deepEqual(errors, []);
        const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save')]).catch(
          (error) => {
            throw Error('No download for ' + row.file + ' ' + errors.join(' '), { cause: error });
          },
        );
        assert.equal(download.suggestedFilename(), row.file.split('/').at(-1));
        assert.ok(readFileSync(await download.path()).equals(files[prefix + row.file]));
        await download.delete();
        // Pace repeated user gestures below the browser's burst limit for file downloads.
        if (process.argv.includes('--all')) await page.waitForTimeout(235);
      }
      await page.keyboard.press('ArrowRight');
    }
    assert.deepEqual(errors, []);
    console.log('Checked', key, selected.length);
  }
  await page.click('#motion');
  await page.waitForTimeout(227);
  await page.click('#motion');
  assert.equal(await page.innerText('#motion'), 'Play');
  await page.click('#focus');
  assert.equal(await page.innerText('#focus'), 'Map');
  await page.keyboard.press('Escape');
  assert.equal(await page.innerText('#focus'), 'Inspect');
  await page.click('#prev');
  assert.match(await page.innerText('#counter'), /24 \/ 24/);
  await page.click('#next');
  for (const [width, height] of [
    [320, 680],
    [390, 860],
    [768, 1024],
    [1010, 625],
    [1440, 918],
  ]) {
    await page.setViewportSize({ width, height });
    assert.deepEqual(
      await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]),
      [width, height],
    );
  }
  await page.goto(start + '?set=Crossings&model=hill_tram&view=close');
  await page.locator('#save:enabled').waitFor();
  assert.equal(await page.innerText('#name'), 'Hill tram');
  assert.equal(await page.innerText('#focus'), 'Map');
  await page.click('#reset');
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : native.call(this, type, ...args);
    };
  });
  await page.reload();
  await page.locator('#save:enabled').waitFor();
  assert.ok(await page.locator('#focus').isDisabled());
  assert.match(await page.innerText('#message'), /WebGL is unavailable/);
  assert.deepEqual(errors, []);
  console.log(
    'Passed',
    rows.length,
    'animated GLBs, four districts, downloads, controls, offline folders, no-WebGL fallback and small screens.',
  );
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
