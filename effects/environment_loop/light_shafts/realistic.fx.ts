// Three neighbouring shafts sway with the branches above them. Gold haze pools around the brightest opening and tiny sparks catch the beam.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4.613;
const emitters: Emitter[] = [
  ...curtain(
    'back',
    [-0.145, 0.073, -0.329],
    3.073,
    period,
    pulseTone('#504048', '#685143', 0.654, 0.807),
    'scribe_halo',
    { turn: 15, order: -3 },
  ),
  ...curtain(
    'wide',
    [-0.151, 0.047, -0.172],
    3.409,
    period,
    pulseTone('#d8af70', '#ffe4b0', 0.689, 0.987),
    'sky_beam',
    { turn: 9, order: -2 },
  ),
  ...curtain(
    'glow',
    [-0.052, 0.211, -0.12],
    3.218,
    period,
    pulseTone('#fbdbc3', '#fff1ce', 0.373, 0.569),
    'sky_beam',
    { turn: 9, order: -1, add: true },
  ),
  ...curtain('edge', [0.45, 0.093, 0], 2.557, period, pulseTone('#fbc075', '#fff7de', 0.514, 0.726), 'sky_beam', {
    turn: 4,
    order: 0,
  }),
  ...foot('source', period, 2.536, -0.943, '#ffc58c', 'soft_circle', 0, 0.521),
  ...puffs(
    'dust',
    [0, -0.641, 0.03],
    0.674,
    period,
    1.763,
    [0.142, 0.498, 0],
    [0.058, 0.137],
    swell('#fff7d2', '#eec382'),
    glow(1.439, 3),
    { rate: 27, count: 3, speed: [0.029, 0.174], noise: 0.115 },
  ),
];
export default defineEffect({
  id: 'environment_loop/light_shafts',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 4.613,
  phases: phases(['loop', 4.613]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
