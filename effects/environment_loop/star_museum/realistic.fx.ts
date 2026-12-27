// A black glass hall supports a gently spinning star sculpture with an inclined orbit.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('wonder_star_museum', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_star_museum_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.864 - 0.953, -0.137], spin: [0, 28 * Math.sin(a), 360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.899, 0.184], period, 0.711, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/star_museum',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 411,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
