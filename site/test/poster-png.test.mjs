import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { packPoster } from '../scripts/poster-png.mjs';

const { PNG } = createRequire(new URL('../../tools/render/package.json', import.meta.url))('pngjs');
function sample() {
  const im = new PNG({ width: 128, height: 128 });
  for (let y = 0; y < im.height; y++)
    for (let x = 0; x < im.width; x++) {
      const color = (x - 67) ** 2 + (y - 53) ** 2 < 42 ** 2 ? [x * 2, 98, y * 2] : [16, 16, 20];
      im.data.set([...color, 255], (y * im.width + x) * 4);
    }
  return im;
}
test('an opaque preview packs once and retains every pixel', () => {
  const source = sample();
  const bytes = PNG.sync.write(source);
  const packed = packPoster(bytes);
  assert.ok(packed.length < bytes.length);
  const back = PNG.sync.read(packed);
  assert.equal(back.width, source.width);
  assert.equal(back.height, source.height);
  assert.deepEqual(back.data, source.data);
  assert.strictEqual(packPoster(packed), packed);
});

test('a single partially transparent pixel keeps the original RGBA file', () => {
  const source = sample();
  source.data[source.data.length - 1] = 254;
  const bytes = PNG.sync.write(source);
  assert.strictEqual(packPoster(bytes), bytes);
});

test('keep a PNG with a gamma chunk byte for byte', () => {
  const source = sample();
  source.gamma = 0.45455;
  const bytes = PNG.sync.write(source);
  assert.ok(bytes.includes('gAMA'));
  assert.strictEqual(packPoster(bytes), bytes);
});
