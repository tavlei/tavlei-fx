// A pair of crossed axes turn on the sign of a forest yard.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('peak_pine_yard', period, 3.079),
  ...clockwork(
    'joint',
    'peak_pine_yard_joint',
    period,
    60,
    (u, a) => ({ p: [0.283, 1.589 - 0.953, 0.683], spin: [0, 0, 44 * Math.cos(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.884, -0.311, 0.584], period, 0.355, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/pine_yard',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1571,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
