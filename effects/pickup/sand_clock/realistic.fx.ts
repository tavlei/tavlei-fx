// A carved hourglass rocks gently in a river of reversed sand. A ring of gold grains rises from the stand.
import { foil } from '../../../spec/src/rewards';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, glow, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#ff9c37',
  fire = '#fff4aa';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('hour', period, ink, fire, { lean: 11, pan: 8, roll: 13, pitch: 19, scale: 1.205 }),
  ...collect('coins', ink, fire, 12, 0.317),
  ...puffs(
    'sand',
    [0, -0.764, 0.478],
    0.147,
    period,
    1.475,
    [0, 1.016, 0.026],
    [0.022, 0.057],
    swell(fire, ink),
    glow(1.446, 3),
    { rate: 31, count: 2, noise: 0.109 },
  ),
  ...ring(6, (a, i) =>
    foil('sweep_' + i, 'proc', radial(a, 0.51, -0.61), 0.081, 0.163, 0.854, 9, light, i * 0.047),
  ),
];
export default defineEffect({
  id: 'pickup/sand_clock',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 4,
  phases: phases(['loop', 4], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
