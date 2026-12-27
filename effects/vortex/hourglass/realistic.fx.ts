// Two sand funnels flowing in opposite directions through a hot, narrow neck.
import { puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.2,
  ink = '#994418',
  fire = '#ffe2a1';
const emitters: Emitter[] = [
  ...eddy('hourglass', period, ink, fire, -4, 2, 1, 1.031, 0.041, 0.043),
  ...driftRing(period, 20, 0.814, 0.112, 0.728, 0.916, ink, fire, 2, false),
  ...puffs(
    'mist',
    [0, 0.839, 0],
    0.126,
    period,
    1.036,
    [0.027, -1.173, 0.043],
    [0.2501, 0.61],
    swell('#ffce84', ink, 0.812),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
];
export default defineEffect({
  id: 'vortex/hourglass',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.18,
  phases: phases(['intro', 0.3], ['loop', 2.5], ['outro', 3.18]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
