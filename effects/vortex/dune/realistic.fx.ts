// Broken coils of sunlit sand across a hollow dust devil.
import { puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 1.8,
  ink = '#97552d',
  fire = '#ffe1a7';
const emitters: Emitter[] = [
  ...eddy('dune', period, ink, fire, 4, 6, -1, 0.981, 0.031, 0.002),
  ...driftRing(period, 24, 0.767, 0.046, 0.583, 0.763, ink, fire, -2, false),
  ...puffs(
    'mist',
    [0, -0.641, 0],
    0.384,
    period,
    1.036,
    [0.027, 1.056, 0.043],
    [0.4755999999999999, 1.16],
    swell('#f3c890', ink, 0.821),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
];
export default defineEffect({
  id: 'vortex/dune',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.78,
  phases: phases(['intro', 0.3], ['loop', 2.1], ['outro', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
