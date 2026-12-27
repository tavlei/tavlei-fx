// An ice arch splits the treeline. Green curtains flicker beyond falling snow and ice.
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#69bfff',
  fire = '#b2fff0';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('fir', period, ink, fire, 1.22, 0.18),
  ...corona('gem', [0, 1.211, 0.21], period, ink, fire, 0.848),
  ...puffs(
    'drift',
    [0.2, 1.326, 0.241],
    0.716,
    period,
    1.731,
    [-0.268, -0.84, 0.055],
    [0.061, 0.136],
    light,
    paint(sprite('snow_flake'), 4, 1.51),
    { rate: 21, noise: 0.317, turn: [-147, 157] },
  ),
];
export default defineEffect({
  id: 'portal/boreal_pass',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.589,
  phases: phases(['loop', 2.8], ['outro', 3.589]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
