// Tall emerald folds travel along a violet curtain in the night sky. A lower band follows a different rhythm, with a dim star field behind both.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, glow, phases, colors } from '../../../spec/src/layers';
const period = 5.353;
const emitters: Emitter[] = [
  ...curtain(
    'night',
    [0, 0.334, -0.391],
    3.847,
    period,
    pulseTone('#152048', '#193053', 0.873, 0.977),
    'scribe_halo',
    { order: -3 },
  ),
  ...curtain('curtain', [0, 0.334, -0.016], 3.681, period, solid('#f0ffff'), 'sky_aurora', {
    cycles: 1,
    gain: 1.593,
    order: 0,
  }),
  ...curtain(
    'blue',
    [0.065, 0.401, -0.097],
    3.326,
    period,
    pulseTone('#8277f7', '#979bf7', 0.651, 0.838),
    'sky_aurora',
    { turn: 9, cycles: 1, offset: 6, order: -1, gain: 1.738 },
  ),
  ...curtain(
    'ray',
    [-0.046, -0.164, 0.113],
    3.047,
    period,
    pulseTone('#43e3a6', '#7affd0', 0.347, 0.536),
    'sky_aurora',
    { turn: -7, cycles: 2, offset: 9, order: 1, add: true, gain: 1.431 },
  ),
  ...airborne(
    'stars',
    39,
    1.903,
    1.432,
    [0.004, 0, 0],
    [0.011, 0.076],
    swell('#baf3ff', '#a9bcff'),
    glow(1.62, 2),
    { speed: [0, 0.006] },
  ),
  ...airborne(
    'twinkle',
    6,
    1.626,
    1.25,
    [0, 0, 0],
    [0.131, 0.331],
    swell('#e9f9ff', '#9adaf6'),
    glow(1.691, 3, sprite('sky_sparkle')),
    { speed: 0 },
  ),
];
export default defineEffect({
  id: 'weather/aurora',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 5.353,
  phases: phases(['loop', 5.353]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
