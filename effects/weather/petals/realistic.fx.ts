// Pale blossom petals drift down on the breeze. A second stream catches an updraft, showing the brighter underside for a moment.
import { cycling } from '../../../spec/src/momentum';
import { mantle } from '../../../spec/src/remedies';
import { puffs, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 4.369;
const emitters: Emitter[] = [
  ...airborne(
    'flurry',
    29,
    1.459,
    1.078,
    [0.253, -0.318, 0.076],
    [0.143, 0.347],
    swell('#ffebdc', '#e86785'),
    paint(sprite('sky_petal'), 1, 1.284),
    { turn: [-164, 163], sheet: cycling(11), noise: 0.139 },
  ),
  ...airborne(
    'pink',
    22,
    1.693,
    1.137,
    [0.137, -0.271, -0.032],
    [0.104, 0.276],
    swell('#df7691', '#a93266'),
    paint(sprite('sky_petal'), -1),
    { turn: [-169, 176], sheet: cycling(7, 6), noise: 0.15 },
  ),
  ...puffs(
    'lift',
    [-0.739, -0.519, 0],
    0.379,
    period,
    1.78,
    [0.594, 0.41, 0.034],
    [0.18, 0.465],
    swell('#ffd1d4', '#fb89a8'),
    paint(sprite('sky_petal'), 3),
    { rate: 13, count: 2, sheet: cycling(10, 3), noise: 0.174, turn: [-84, 96] },
  ),
  ...mantle('pollen', 16, 1.078, 0.084, 0.974, [0.263, -0.06, 0], swell('#ffe9c7', '#ff9c81'), glow(1.396, 3)),
];
export default defineEffect({
  id: 'weather/petals',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 4.369,
  phases: phases(['loop', 4.369]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
