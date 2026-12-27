import { test } from 'node:test';
import assert from 'node:assert/strict';
import { straightPixels, gridInfo } from './atlas.mjs';

test('lift additive pixels into straight alpha and flip WebGL rows exactly once', () => {
  const src = Uint8Array.of(64, 0, 32, 0, 0, 0, 0, 0, 128, 64, 0, 128, 255, 156, 0, 255);
  const out = new Uint8ClampedArray(src.length);
  assert.equal(straightPixels(src, out, 2), 3);
  assert.deepEqual([...out], [255, 128, 0, 128, 255, 156, 0, 255, 255, 0, 128, 64, 0, 0, 0, 0]);
  assert.throws(() => straightPixels(src, out, 3));
});
test('tile rectangles cover a single image with no overlap and conserve duration', () => {
  for (const [grid, tile] of [
    [4, 512],
    [6, 256],
    [8, 128],
  ]) {
    const { frames, meta } = gridInfo(grid, tile, 2.321);
    assert.equal(Object.keys(frames).length, grid * grid);
    assert.equal(meta.size.w, grid * tile);
    const positions = new Set();
    let time = 0;
    for (const { frame: f, duration } of Object.values(frames)) {
      assert.equal(f.w, tile);
      assert.equal(f.h, tile);
      assert.ok(f.x >= 0 && f.x + tile <= meta.size.w && f.y >= 0 && f.y + tile <= meta.size.h);
      positions.add(f.x + f.y * meta.size.w);
      time += duration;
    }
    assert.equal(positions.size, grid * grid);
    assert.equal(time, 2321);
  }
  for (const args of [
    [7, 128, 2],
    [8, 512, 2],
    [4, 128, Infinity],
  ])
    assert.throws(() => gridInfo(...args));
});
