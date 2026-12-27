// Copper lamps sway in the heat above the salt sea. A segmented sun melts into the crossing.
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.6,
  ink = '#ff7856',
  fire = '#ffe2a7';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('torii', period, ink, fire, 1.22, 0.18),
  ...[-1, 1].flatMap((s, i) => [
    ...corona('lamp_' + i, [s * 1.194, 0.544, 0.134], period, ink, fire, 0.693),
    ...puffs(
      'wick_' + i,
      [s * 1.19, 0.364, 0.14],
      0.046,
      period,
      0.804,
      [0.116 * s, 0.67, 0.071],
      [0.042, 0.107],
      light,
      glow(2.131, 4),
      { rate: 12, noise: 0.324, start: 0.416 * i },
    ),
  ]),
];
export default defineEffect({
  id: 'portal/sunset_strait',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.389,
  phases: phases(['loop', 2.6], ['outro', 3.389]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
