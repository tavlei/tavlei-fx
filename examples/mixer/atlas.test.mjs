import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gifPlan, straightPixels, gridInfo } from './atlas.mjs';

test('lift additive pixels into straight alpha and flip WebGL rows exactly once', () => {
  const src = Uint8Array.of(64, 0, 32, 0, 0, 0, 0, 0, 128, 64, 0, 128, 255, 156, 0, 255);
  const out = new Uint8ClampedArray(src.length);
  assert.equal(straightPixels(src, out, 2), 3);
  assert.deepEqual([...out], [255, 128, 0, 128, 255, 156, 0, 255, 255, 0, 128, 64, 0, 0, 0, 0]);
  assert.throws(() => straightPixels(src, out, 3));
});
test('tile rectangles cover a single image with no overlap and conserve duration', () => {
  for (const [grid, tile] of [
    [4, 192],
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

test('GIF boundaries keep short hits and long spells on time without slow 10 ms frames', () => {
  for (const seconds of [0.01, 0.22, 0.6, 0.75, 1.221, 2.691, 62.982, 126]) {
    for (const count of [16, 36, 64]) {
      const ticks = gifPlan(count, seconds);
      assert.ok(ticks.length > 0 && ticks.length <= count);
      assert.deepEqual(
        ticks.map((t) => t.index),
        [...new Set(ticks.map((t) => t.index))].sort((a, b) => a - b),
      );
      assert.ok(ticks.every((t) => t.index >= 0 && t.index < count && t.delay >= 20 && t.delay % 10 === 0));
      assert.equal(
        ticks.reduce((s, t) => s + t.delay, 0),
        10 * Math.max(2, Math.round(seconds * 100)),
      );
    }
  }
  assert.throws(() => gifPlan(0, 0.1));
  assert.throws(() => gifPlan(16, NaN));
});
