// A cyclone of long crystal shards, milky contrails and broken glass.
import { foot, puffs } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 1.6,
  ink = '#357ab8',
  fire = '#b5edff';
const emitters: Emitter[] = [
  ...eddy('hail', period, ink, fire, 7, 9, 1, 1.019, 0.068, 0.148),
  ...driftRing(period, 18, 0.892, 0.121, 0.717, 0.589, ink, fire, -1, false),
  ...puffs(
    'mist',
    [0, -0.315, 0],
    0.553,
    period,
    1.036,
    [0.027, 0.798, 0.043],
    [0.38744999999999996, 0.945],
    swell('#bdedfa', ink, 0.63),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
  ...foot('basin', period, 2.917, -0.918, '#162038', sprite('pressure_core'), -3, 0.946),
];
export default defineEffect({
  id: 'vortex/hail',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.58,
  phases: phases(['intro', 0.3], ['loop', 1.9], ['outro', 2.58]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
