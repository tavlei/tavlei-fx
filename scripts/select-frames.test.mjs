import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measureFrame, selectFrames, phaseAt } from './select-frames.mjs';

const bg = [16, 16, 20];
function sample(step, x = 0, light = 200) {
  const data = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < data.length; i += 4) data.set([...bg, 255], i);
  for (let dx = 0; dx < 3; dx++)
    for (let dy = 0; dy < 3; dy++) data.set([light, light, light, 255], (64 * (24 + dy) + x + dx) * 4);
  return measureFrame({ data, width: 64, height: 64 }, bg, step);
}

test('all three frames share a crop that covers the whole path', () => {
  const stats = [sample(1, 0), sample(2, 31), sample(3, 61)];
  const { crop, steps } = selectFrames(stats, 64);
  assert.deepEqual(crop, [0, 0, 64]);
  assert.deepEqual(steps, [1, 2, 3]);
  assert.deepEqual(selectFrames(stats, 64), selectFrames(stats, 64));
});

test('a travelling shot retains a visible flight and impact even with a bright aftermath', () => {
  const stats = [
    sample(1, 5, 220),
    sample(10, 25, 145),
    sample(20, 48, 50),
    sample(30, 44, 210),
    sample(40, 42, 249),
    sample(50, 41, 244),
  ];
  const phases = [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'travel', start: 0.1, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.4 },
    { name: 'linger', start: 0.4, end: 1 },
  ];
  const chosen = selectFrames(stats, 64, phases).steps;
  assert.ok(chosen.includes(10) && chosen.includes(20));
  assert.equal(phaseAt(phases, 18), 'impact');
  assert.equal(phaseAt([{ name: 'proc', start: 0, end: 3 }, ...phases], 19), 'impact');
});

test('never invent frames for a flash or duplicate the same simulation step', () => {
  const empty = sample(0, 1, 16);
  assert.throws(() => selectFrames([empty], 64), /No visible/);
  const single = selectFrames([empty, sample(1, 8), sample(1, 8), sample(2, 1, 16)], 64);
  assert.deepEqual(single.steps, [1]);
  assert.deepEqual(single.indices, [1]);
  const two = selectFrames([empty, sample(1, 12), sample(2, 28)], 64);
  assert.deepEqual(two.steps, [1, 2]);
});
