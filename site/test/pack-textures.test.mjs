import { test } from 'vitest';
import { createRequire } from 'node:module';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import { packTexture } from '../scripts/poster-png.mjs';
import { packSiteTextures } from '../../scripts/pack-site-textures.mjs';

const { PNG } = createRequire(new URL('../../tools/render/package.json', import.meta.url))('pngjs');
function pixels(gray, opaque) {
  const img = new PNG({ width: 96, height: 31 });
  for (let i = 0; i < img.data.length; i += 4) {
    const value = (i >> 2) % 11;
    img.data.set([value, gray ? value : 127, gray ? value : 212, opaque ? 255 : ((i >> 2) % 5) * 53], i);
  }
  return img;
}
for (const gray of [false, true])
  for (const opaque of [false, true]) {
    test('site encoding retains all RGBA bytes, gray=' + gray + ', opaque=' + opaque, () => {
      const image = pixels(gray, opaque);
      const bytes = PNG.sync.write(image);
      const packed = packTexture(bytes, '{}');
      assert.ok(packed.length < bytes.length);
      assert.equal(packed[25], (gray ? 0 : 2) + (opaque ? 0 : 4));
      assert.deepEqual(PNG.sync.read(packed).data, image.data);
      assert.strictEqual(packTexture(packed, '{}'), packed);
    });
  }
test('skip signed files, color-managed PNGs, other formats and tracked input bytes', () => {
  const image = pixels(false, false);
  const bytes = PNG.sync.write(image);
  const saved = Buffer.from(bytes);
  for (const proof of ['{"sha256":"abc"}', '{"inputHash":"abc"}', '{"source":"' + 'e'.repeat(40) + '"}'])
    assert.strictEqual(packTexture(bytes, proof), bytes);
  image.gamma = 0.45455;
  const gamma = PNG.sync.write(image);
  assert.strictEqual(packTexture(gamma, '{}'), gamma);
  const other = Buffer.from('mesh');
  assert.strictEqual(packTexture(other, '{}'), other);
  assert.deepEqual(bytes, saved);
});

test('the overlay excludes material maps and the sprites consumed by the starter', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tavlei texture '));
  try {
    const site = join(dir, 'site'),
      dest = join(dir, 'output');
    const add = (k, data) => {
      const path = join(site, k);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    };
    const encoded = PNG.sync.write(pixels(true, false));
    const steps = JSON.parse(readFileSync(new URL('../../examples/steps/assets.json', import.meta.url)));
    const tex = 'textures/procedural/';
    add('preview/index.json', JSON.stringify([{ slug: 'spawn/fair/toon' }]));
    add(
      'preview/data/spawn/fair/toon.json',
      JSON.stringify({ emitters: [{ render: { mode: 'mesh', texture: { file: tex + 'star.png' } } }] }),
    );
    const url = 'preview/assets/' + tex;
    add(url + 'star.png', encoded);
    add(url + 'locked.png', encoded);
    add(url + 'locked.png.provenance.json', '{"sha256":"abc"}');
    add('sprites/' + steps.fox.path, encoded);
    add('preview/assets/' + steps.patterns[0].path, encoded);
    add(url + 'spark.png', encoded);
    add(url + 'spark.png.provenance.json', '{}');
    const report = packSiteTextures(site, dest);
    assert.equal(report.scanned, 5);
    assert.deepEqual(
      report.changed.map((r) => r.file),
      [url + 'spark.png'],
    );
    assert.ok(report.saved > 0);
    assert.deepEqual(readFileSync(join(site, url + 'spark.png')), encoded);
    assert.ok(!existsSync(join(dest, 'files', 'sprites')));
    assert.deepEqual(readdirSync(join(dest, 'files', url)), ['spark.png']);
    assert.equal(JSON.parse(readFileSync(join(dest, 'report.json'))).saved, report.saved);
    assert.throws(() => packSiteTextures(site, dest));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
