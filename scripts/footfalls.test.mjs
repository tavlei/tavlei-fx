import { test } from 'node:test';
import assert from 'node:assert/strict';
import { land } from '../examples/footfalls/contact.mjs';
import { settings, walker } from '../examples/footfalls/stride.mjs';

function track(n) {
  const path = walker(0.48);
  const contacts = [];
  for (let frame = 0; frame <= n; frame++) {
    const t = frame / n;
    contacts.push(...path.move({ x: 6 * t, z: -8 * t }));
  }
  return contacts.map(({ x, z, ux, uz, foot }) => [x, z, ux, uz, foot].map((v) => Math.round(v * 1e8)));
}
test('step spacing is independent of speed and update rate', () => {
  const reference = track(60);
  assert.equal(reference.length, 20);
  for (const n of [5, 12, 24, 30, 120, 144, 2048]) assert.deepEqual(track(n), reference);
});
test('stationary frames, discontinuities and new strokes leave no trail', () => {
  const path = walker(0.4);
  for (let i = 0; i < 91; i++) assert.deepEqual(path.move({ x: 5, z: 0.1 }), []);
  assert.deepEqual(path.move({ x: -18, z: 0.1 }), []);
  assert.deepEqual(path.move({ x: Infinity, z: 0.1 }), []);
  assert.deepEqual(path.move({ x: 0, z: 0 }), []);
  path.move({ x: 0.39, z: 0 });
  path.reset({ x: 3, z: 4 });
  assert.deepEqual(path.move({ x: 3.25, z: 4 }), []);
  for (const invalid of [0, -1, NaN, Infinity]) assert.throws(() => walker(invalid), RangeError);
});
test('carry the remainder through a turn and alternate across the new tangent', () => {
  const path = walker(0.5, 0.125);
  path.reset({ x: 0, z: 0 });
  assert.deepEqual(path.move({ x: 0.25, z: 0 }), []);
  assert.deepEqual(path.move({ x: 0.25, z: 1 }), [
    { x: 0.375, z: 0.25, ux: 0, uz: 1, foot: -1, fraction: 0.25 },
    { x: 0.125, z: 0.75, ux: 0, uz: 1, foot: 1, fraction: 0.75 },
  ]);
  const [next] = path.move({ x: 0, z: 1 });
  assert.equal(next.x, 0);
  assert.equal(next.z, 1.125);
  assert.equal(next.fraction, 1);
});
test('copy both targets so the previous step cannot follow the actor', () => {
  let targets;
  const effect = {};
  const instance = { object: {} };
  const hit = { x: 4, y: 1, z: 8 };
  const forward = { x: 0, z: -1 };
  const mark = land(
    (fx, options) => {
      assert.equal(fx, effect);
      targets = options;
      return instance;
    },
    { add: (o) => assert.equal(o, instance.object) },
    effect,
    hit,
    forward,
  );
  hit.z = 999;
  forward.z = 1;
  assert.equal(mark, instance);
  assert.deepEqual(targets, { from: [4, 1, 9], to: [4, 1, 8] });
});
test('shared links use only supported surfaces, speeds and step lengths', () => {
  assert.deepEqual(settings('?ground=mud&pace=run&cm=83&paused=1'), {
    ground: 'mud',
    fast: true,
    cm: 83,
    paused: true,
  });
  assert.deepEqual(settings('?ground=__proto__&pace=sprint&cm=0&paused=true'), settings(''));
  assert.deepEqual(settings('?ground=../../&cm=Infinity'), settings(''));
});
