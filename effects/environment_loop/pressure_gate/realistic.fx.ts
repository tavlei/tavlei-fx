// A circular pressure hatch turns through its locking cycle beneath a short array of signal lights.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('post_pressure_gate', period, 3.079),
  ...clockwork(
    'joint',
    'post_pressure_gate_joint',
    period,
    69,
    (u, a) => ({ p: [0, 1.109 - 0.953, 0.488 + 0.047 * Math.cos(a)], spin: [0, 0, 104 * (1 - Math.cos(a))] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.167, 0.678], period, 0.409, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/pressure_gate',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 618,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
