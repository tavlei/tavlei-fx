// A teapot suspended from a bamboo hoist tips over a waiting cup.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('peak_tea_terrace', period, 3.079),
  ...clockwork(
    'joint',
    'peak_tea_terrace_joint',
    period,
    57,
    (u, a) => ({ p: [0.206, 1.481 - 0.953, 0.433], spin: [0, 0, -25 + 24 * Math.cos(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.729, -0.316, 0.55], period, 0.274, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/tea_terrace',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1558,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
