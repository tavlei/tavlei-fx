// Twin suspended signal lamps drift between a pair of city radio towers.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('trip_signal_blimp', period, 3.079),
  ...clockwork(
    'joint',
    'trip_signal_blimp_joint',
    period,
    60,
    (u, a) => ({
      p: [0.527 * Math.sin(a), 1.858 + 0.177 * Math.sin(2 * a) - 0.953, 0.531],
      spin: [0, 8 * Math.sin(a), 7 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [1.084, 1.155, -0.319], period, 0.417, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/signal_blimp',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 813,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
