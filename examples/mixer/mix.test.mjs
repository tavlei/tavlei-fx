import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseQuery, indexOf, queryRows, serialize, endTime, layer, frameFor, MAX } from './mix.mjs';

const orbit = 'projectile/orb/toon',
  token = 'environment_loop/gold_leaf/realistic';
const lib = indexOf([
  { slug: orbit, duration: 2, element: 'ice', elements: ['ice', 'fire'], lifecycle: 'one_shot' },
  {
    slug: token,
    duration: 3.8,
    element: 'holy',
    elements: ['holy'],
    lifecycle: 'loop',
    pr: 1,
    collection: 'Autumn',
  },
  { slug: '../../x', duration: 1, element: 'fire', elements: ['fire'] },
]);
test('roundtrips two different casts of one orb and a muted loop', () => {
  const layers = [
    layer(lib, orbit, null, 0.25),
    layer(lib, orbit, 'fire', 1.21, -1, 0.26),
    layer(lib, token, null, 3.68, 1.68, -0.45, true),
  ];
  const encoded = serialize(layers, 'duel');
  assert.deepEqual(parseQuery(new URLSearchParams(encoded), lib), { layers, setting: 'duel' });
  assert.equal(lib.size, 2);
  assert.ok(Math.abs(endTime(layers) - 7.48) < 0.001);
  assert.deepEqual(queryRows([...lib.values()], 'gold AUTUMN', 'environment_loop', 'review'), [
    lib.get(token),
  ]);
  assert.equal(queryRows([...lib.values()], 'gold', '', 'core').length, 0);
});
test('ignores invalid sets, unknown slugs, numbers and palettes before fetching any assets', () => {
  for (const [slug, element, t, x, y, m] of [
    ['../a/b', 'ice', 0, 0, 0, 0],
    [orbit, 'wind', 0, 0, 0, 0],
    [orbit, 'fire', 0, 0, 3, 0],
    [orbit, 'ice', 7, 0, 0, 0],
    [orbit, 'ice', 1, 0, 0, 9],
    [orbit, 'ice', 1, 'Infinity', 0, 0],
    [orbit, 'fire', 0, '', 0, 0],
  ]) {
    assert.equal(
      parseQuery(new URLSearchParams({ fx: [slug, element, t, x, y, m].join(',') }), lib),
      undefined,
    );
  }
  assert.equal(
    parseQuery(new URLSearchParams(serialize(Array(MAX + 1).fill(layer(lib, orbit)), 'mage')), lib),
    undefined,
  );
  const known = new URLSearchParams(serialize([layer(lib, orbit)], 'unknown'));
  assert.equal(parseQuery(known, lib).setting, 'studio');
});
test('single-hit sprite sheets end with the authored clip, including a short slash',()=>{
 assert.equal(endTime([{duration:.75,at:0}]),.75);
 assert.equal(endTime([]),1);
});
test('a delayed shot ends once and a loop can continue until the last layer', () => {
  const l = layer(lib, orbit, null, 0.2);
  assert.equal(frameFor(0.19, l), -1);
  assert.equal(frameFor(0.2, l), 1);
  assert.equal(frameFor(1.2, l), 60);
  assert.equal(frameFor(2.2, l), -1);
  assert.equal(frameFor(0.5, { ...l, mute: true }), -1);
  assert.equal(frameFor(4, layer(lib, token)), 240);
});
