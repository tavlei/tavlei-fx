// Bone horns emerge through a furnace-red aura. A hit drives dust sideways and a pair of red-hot shock fronts out beyond the tips.
import { cycling } from '../../../spec/src/momentum';
import { mantle } from '../../../spec/src/remedies';
import { suit, answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, chips, fade, swell, paint, streak, phases, ring, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  suit('war_horns', period, 1.034, [0, -4, -7], '#ffe9d1'),
  skin('coal', period, 2.409, pulseTone('#622321', '#91251e', 0.756, 0.988)),
  {
    ...skin('magma', period, 2.059, pulseTone('#ff4112', '#ffa70d', 0.656, 0.997), 'condition_slag', 1),
    textureSheet: cycling(16 / period),
  },
  ...mantle(
    'cinders',
    28,
    0.919,
    0.127,
    0.657,
    [0, 0.641, 0],
    fade('#ffce73', '#ea3411'),
    { ...streak(0.142, 3, 1.941), blend: 'additive' },
    { curl: 0.176, scatter: 0.256 },
  ),
  ...mantle(
    'heat',
    10,
    0.773,
    1.298,
    0.394,
    [0, 0.356, 0],
    swell('#ffa124', '#ef1010', 0.763),
    { ...paint(sprite('smoke_wisp'), -1, 1.546), material: 'hot' },
    { curl: 0.18, sheet },
  ),
  ...answer('howl', [0, 0.039, 0.041], 2.174, 0.453, '#ffe7bb', '#ff2617', 'pace_pressure'),
  ...ring(2, (a, i) =>
    answer(
      'flare_' + i,
      [i ? 0.57 : -0.57, 0.426, 0.136],
      1.259,
      0.512,
      '#fffce7',
      '#ea2014',
      'optic_lens',
      0.01,
      i ? -37 : 37,
    ),
  ),
  eject('chips', 0.354, 38, 0.697, 0.124, 1.594, [0, 0.341, 0], 0.773, fade('#ffce68', '#ff2312'), {
    ...streak(0.186, 4),
    blend: 'additive',
  }),
  eject(
    'gust',
    0.541,
    7,
    0.811,
    0.961,
    0.72,
    [0, 0.084, 0],
    0.248,
    swell('#c3471b', '#612327'),
    paint(sprite('smoke_billow'), 1),
    { sheet },
  ),
];
export default defineEffect({
  id: 'status/berserk',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.934]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  materials: {
    hot: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'distortion', strength: 0.025, scale: 0.876, scroll: [0, 0.473] },
        { node: 'soft', distance: 0.348 },
      ],
    },
  },
});
