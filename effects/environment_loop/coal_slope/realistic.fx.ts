// A mine cart climbs a slanted pair of rails to a hillside bunker.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('peak_coal_slope', period, 3.079),
  ...clockwork(
    'joint',
    'peak_coal_slope_joint',
    period,
    69,
    (u, a) => ({ p: [0.792 * Math.sin(a), 1.139 + 0.372 * Math.sin(a) - 0.953, 0.493], spin: [0, 0, 25.16] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.821, 1.022, -0.276], period, 0.341, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/coal_slope',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1556,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
