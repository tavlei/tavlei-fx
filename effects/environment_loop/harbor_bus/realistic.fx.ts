// A bright commuter bus passes three high-rise buildings and a covered stop.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('trip_harbor_bus', period, 3.079),
  ...clockwork(
    'joint',
    'trip_harbor_bus_joint',
    period,
    60,
    (u, a) => ({ p: [0.79 * Math.sin(a), 0.351 - 0.953, 0.339], spin: [0, 0, 0.59 * Math.cos(4 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.247, 0.763, -0.151], period, 0.314, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/harbor_bus',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 795,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
