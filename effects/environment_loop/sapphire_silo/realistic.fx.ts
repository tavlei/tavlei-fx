// An enclosed bucket conveyor carries grain to a sapphire silo.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('peak_sapphire_silo', period, 3.079),
  ...clockwork(
    'joint',
    'peak_sapphire_silo_joint',
    period,
    63,
    (u, a) => ({
      p: [0.54, 1.046 + 0.501 * Math.cos(a) - 0.953, 0.252],
      spin: [0, 0, -11 + 11 * Math.cos(2 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.847, 1.175, 0.133], period, 0.269, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/sapphire_silo',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1572,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
