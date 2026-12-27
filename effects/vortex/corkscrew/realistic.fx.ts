// A trio of frayed copper streamers flaring at the lip of a waterspout.
import { puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 1.8,
  ink = '#196473',
  fire = '#8ff9eb';
const emitters: Emitter[] = [
  ...eddy('corkscrew', period, ink, fire, -5, 4, 1, 0.982, 0.037, -0.013),
  ...driftRing(period, 21, 0.713, 0.331, 0.841, 0.528, ink, fire, 2, false),
  ...puffs(
    'mist',
    [0, -0.65, 0],
    0.317,
    period,
    1.036,
    [0.027, 1.282, 0.043],
    [0.41368999999999995, 1.009],
    swell(fire, ink, 0.63),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
];
export default defineEffect({
  id: 'vortex/corkscrew',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.78,
  phases: phases(['intro', 0.3], ['loop', 2.1], ['outro', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
