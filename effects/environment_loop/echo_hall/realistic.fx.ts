// A swinging concert bell fills the circular opening of a tall echo hall.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('peak_echo_hall', period, 3.079),
  ...clockwork(
    'joint',
    'peak_echo_hall_joint',
    period,
    57,
    (u, a) => ({ p: [0, 2.053 - 0.953, 0.011], spin: [0, 0, 29 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.785, -0.302, 0.478], period, 0.232, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/echo_hall',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1570,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
