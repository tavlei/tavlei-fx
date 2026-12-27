// A vertical ice saw spins at the foot of a narrow winter mill.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('peak_winter_mill', period, 3.079),
  ...clockwork(
    'joint',
    'peak_winter_mill_joint',
    period,
    54,
    (u, a) => ({ p: [0.557, 1.058 - 0.953, 0.431], spin: [0, 0, 360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.38, 0.512, 0.329], period, 0.36, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/winter_mill',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1557,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
