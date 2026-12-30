// A boarding ramp folds up to meet the orange edge of an airlock.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('post_airlock_stairs', period, 3.079),
  ...clockwork(
    'joint',
    'post_airlock_stairs_joint',
    period,
    57,
    (u, a) => ({ p: [0, 0.804 - 0.953, 0.348], spin: [-11 + 43 * Math.cos(a), 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.43, 0.391], period, 0.377, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/airlock_stairs',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 632,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
