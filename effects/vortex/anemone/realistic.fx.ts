// Three tiers of curling sea grass swept outwards from a purple heart.
import { puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.6,
  ink = '#7c3595',
  fire = '#f48bde';
const emitters: Emitter[] = [
  ...eddy('anemone', period, ink, fire, -14, 13, 1, 1.097, 0.081, -0.216),
  ...driftRing(period, 19, 1.011, 0.158, 0.741, 0.433, ink, fire, -1, false),
  ...puffs(
    'mist',
    [0, -0.201, 0],
    0.61,
    period,
    1.036,
    [0.027, 0.728, 0.043],
    [0.32062, 0.782],
    swell('#df90f4', ink, 0.726),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
];
export default defineEffect({
  id: 'vortex/anemone',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.58,
  phases: phases(['intro', 0.3], ['loop', 2.9], ['outro', 3.58]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
