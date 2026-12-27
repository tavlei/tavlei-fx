// Climbing pairs of silver feathers, each split around a gold quill.
import { foot, puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.2,
  ink = '#357aac',
  fire = '#dbf4ff';
const emitters: Emitter[] = [
  ...eddy('wingbeats', period, ink, fire, 12, 9, 1, 1.04, 0.103, 0.01),
  ...driftRing(period, 15, 1.065, 0.203, 0.652, 0.516, ink, fire, 2, true),
  ...puffs(
    'mist',
    [0, -0.599, 0],
    0.397,
    period,
    1.036,
    [0.027, 1.143, 0.043],
    [0.48585, 1.185],
    swell('#b7e3ff', ink, 0.63),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
  ...foot('basin', period, 2.917, -0.918, '#162038', sprite('pressure_core'), -3, 0.946),
];
export default defineEffect({
  id: 'vortex/wingbeats',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.18,
  phases: phases(['intro', 0.3], ['loop', 2.5], ['outro', 3.18]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
