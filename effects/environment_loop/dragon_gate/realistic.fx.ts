// An open mountain gateway carries a dancing dragon banner between two watch roofs.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('wonder_dragon_gate', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_dragon_gate_joint',
    period,
    69,
    (u, a) => ({
      p: [0, 1.438 - 0.953, 0.647],
      spin: [17 + 14 * Math.sin(2 * a), 6 * Math.cos(a), 5 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.152, 0.787], period, 0.39, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/dragon_gate',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 424,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
