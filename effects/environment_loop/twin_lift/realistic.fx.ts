// Fan blades tilt as the loading bay tests a twin lift plane.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('trip_twin_lift', period, 3.079),
  ...clockwork(
    'joint',
    'trip_twin_lift_joint',
    period,
    69,
    (u, a) => ({ p: [0, 1.31 - 0.953, 0.081], spin: [12 * Math.sin(a * 2), 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.132, 0.912], period, 0.321, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/twin_lift',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 810,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
