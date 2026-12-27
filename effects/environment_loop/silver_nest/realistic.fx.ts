// A hatching egg peeks above a crown of sloping silver beams.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('peak_silver_nest', period, 3.079),
  ...clockwork(
    'joint',
    'peak_silver_nest_joint',
    period,
    54,
    (u, a) => ({
      p: [0, 1.821 + 0.268 * Math.sin(a) - 0.953, 0],
      spin: [0, 20 * Math.cos(a), 16 * Math.sin(3 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.518, -0.258, 0.474], period, 0.327, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/silver_nest',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1575,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
