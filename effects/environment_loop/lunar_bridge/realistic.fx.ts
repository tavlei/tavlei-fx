// A pale moon bridge spans a canal while a lantern barge passes underneath.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('wonder_lunar_bridge', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_lunar_bridge_joint',
    period,
    63,
    (u, a) => ({
      p: [0.13 * Math.cos(a), 0.237 + 0.026 * Math.sin(2 * a) - 0.953, 0.746 * Math.sin(a)],
      spin: [1 * Math.sin(a), 11 * Math.cos(a), 3 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [1.17, 0.468, 0.479], period, 0.438, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/lunar_bridge',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 422,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
