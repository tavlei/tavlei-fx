import test from 'node:test';
import assert from 'node:assert/strict';
import { inside, step, clock, resolveRound, frame, pixels, sequence, limit } from './logic.mjs';

test('the rendered tile is indexed row-first and clamped at the far edge', () => {
  const mask = pixels(Uint8Array.of(255, 255, 18, 80, 0, 0, 0, 81, 0, 0, 0, 255, 0, 0, 0, 0));
  assert.deepEqual(
    [
      [0, 0],
      [0.5, 0.48],
      [0.1, 1],
      [1, 1],
    ].map(([x, y]) => inside(mask, x, y, 2)),
    [false, true, true, false],
  );
  assert.deepEqual([-0.1, 0, 0.499, 0.5, 1, 1.2].map(frame), [0, 0, 11, 12, 23, 23]);
});
test('tap and diagonal movement have a fixed speed and stop at the target', () => {
  const p = { x: 0.5, y: 0.5 };
  const dest = { x: 0.65, y: 0.7 };
  assert.ok(Math.abs(step(p, dest, 0.1).y - 0.58) < 1e-10);
  assert.deepEqual(step(p, dest, 1), dest);
  assert.deepEqual(step(p, p, 1), p);
  assert.deepEqual(step(p, { x: 20, y: 0.5 }, 20), { x: 0.954, y: 0.5 });
});
test('the chosen pattern opens a shuffled run of twelve different attacks', () => {
  const keys = Array.from({ length: 24 }, (_, i) => i);
  for (const start of keys) {
    const deck = sequence(keys, start, () => 0.5);
    assert.equal(deck[0], start);
    assert.equal(new Set(deck).size, limit);
    assert.equal(deck.length, limit);
  }
  assert.ok(clock(1, 1600, false) > clock(10, 1600, false));
  assert.ok(clock(12, 1400, true) > clock(12, 1400, false));
  assert.equal(clock(12, 1200, false), 1220);
});
test('the last hit can still cost the game', () => {
  assert.deepEqual(resolveRound(9, 3, true), { status: 'playing', hearts: 2 });
  assert.deepEqual(resolveRound(12, 2, true), { status: 'won', hearts: 1 });
  assert.deepEqual(resolveRound(12, 1, true), { status: 'lost', hearts: 0 });
  assert.deepEqual(resolveRound(12, 1, false), { status: 'won', hearts: 1 });
});
