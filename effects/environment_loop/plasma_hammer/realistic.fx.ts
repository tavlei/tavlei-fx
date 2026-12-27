// A piston drops a hot compression head onto a bright billet.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('post_plasma_hammer', period, 3.079),
  ...clockwork(
    'joint',
    'post_plasma_hammer_joint',
    period,
    69,
    (u, a) => ({ p: [0, 1.378 - 0.746 * Math.sin(a / 2) ** 6 - 0.953, 0.06], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.391, 0.384], period, 0.644, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/plasma_hammer',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 630,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
