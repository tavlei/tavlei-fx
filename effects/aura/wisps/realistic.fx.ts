// Pale streamers of smoke twist out of the body. Darker, heavier curls hang in place as the thin tips unravel.
import { mantle } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, solid, paint, glow, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'shade',
    phase: 'loop',
    lifetime: 2.447,
    size: 1.64,
    color: solid('#463959', 0.486),
    render: paint(sprite('scribe_halo'), -4),
  }),
  ...mantle(
    'root',
    13,
    1.196,
    1.683,
    0.346,
    [0, 0.189, 0],
    swell('#392b50', '#433671', 0.939),
    paint(sprite('smoke_billow'), -3),
    { sheet, curl: 0.188 },
  ),
  ...mantle(
    'column',
    6,
    1.346,
    1.854,
    0.316,
    [0, 0.496, 0],
    swell('#c1b5da', '#756b89', 0.627),
    paint(sprite('smoke_wisp'), -2),
    { sheet, curl: 0.165, turn: 27 },
  ),
  ...mantle(
    'twist',
    7,
    1.212,
    1.542,
    0.438,
    [0, 0.466, 0],
    swell('#ded1ee', '#a9c0e7', 0.728),
    paint(sprite('smoke_column_b'), 0, 1.185),
    { sheet, curl: 0.268, turn: 21 },
  ),
  ...mantle(
    'embers',
    14,
    1.186,
    0.083,
    0.412,
    [0.041, 0.601, 0.014],
    swell('#fff8e6', '#b7baff'),
    glow(1.693, 2),
    { curl: 0.208, scatter: 0.206 },
  ),
  ...mantle(
    'tip',
    7,
    0.688,
    0.473,
    0.386,
    [0, 0.616, 0],
    swell('#fefbff', '#b7bbd9', 0.697),
    glow(1.365, 3, sprite('smoke_wisp')),
    { sheet, curl: 0.264 },
  ),
];
export default defineEffect({
  id: 'aura/wisps',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.447,
  phases: phases(['loop', 2.447]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
