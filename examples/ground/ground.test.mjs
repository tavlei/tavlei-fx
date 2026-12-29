import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  settings,
  sceneUrl,
  defaultScene,
  palettes,
  maxFrame,
  tiltRange,
  request,
  snippet,
} from './ground.mjs';

test('the guide uses available horizontal palettes and the whole one-shot duration', () => {
  const fx = JSON.parse(readFileSync(new URL('../../effects/nova/ring/toon.fx.json', import.meta.url)));
  assert.equal(maxFrame, 60 * fx.duration);
  assert.equal(fx.taxonomy.lifecycle, 'one_shot');
  assert.ok(fx.emitters.every((e) => e.render.mode === 'horizontal'));
  for (const color of palettes) {
    assert.ok(fx.elements[color]);
    assert.ok(snippet(color).includes(fx.id + ':' + color));
    assert.ok(request(color).includes(fx.id + ':' + color));
  }
  assert.throws(() => snippet('sky'));
});
test('links preserve timing, camera and the comparison mode without accepting arbitrary URLs', () => {
  for (const degrees of tiltRange)
    for (const frame of [0, 36, maxFrame])
      for (const element of palettes)
        for (const compare of ['through', 'coplanar'])
          for (const obstruction of [true, false]) {
            const state = { degrees, frame, element, compare, obstruction },
              url = new URL(sceneUrl(state));
            assert.equal(url.origin, 'https://tavlei.github.io');
            assert.deepEqual(settings(url.search), state);
          }
  assert.equal(new URL(sceneUrl(defaultScene)).search, '');
});
test('invalid input cannot add code to the snippet or put the animation outside its timeline', () => {
  assert.deepEqual(
    settings('?element=javascript%3Aalert(7)&angle=2.9&frame=NaN&ledge=false&compare=unknown'),
    defaultScene,
  );
  assert.equal(settings('?angle=0').degrees, tiltRange[0]);
  assert.equal(settings('?angle=999').degrees, tiltRange[1]);
  assert.equal(settings('?frame=999').frame, maxFrame);
});
