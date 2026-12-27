// A forest engine shuttles between an evergreen stand and a red signal light.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('trip_forest_express', period, 3.079),
  ...clockwork(
    'joint',
    'trip_forest_express_joint',
    period,
    57,
    (u, a) => ({ p: [0.901 * Math.cos(a), 0.468 - 0.953, 0.396], spin: [0, 0, 0.91 * Math.sin(4 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [1.139, 0.589, 0.053], period, 0.338, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/forest_express',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 794,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
