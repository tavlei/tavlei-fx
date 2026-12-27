// An outrigger skiff swings at anchor with a leaning palm and a stone marker.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('trip_islet_skiff', period, 3.079),
  ...clockwork(
    'joint',
    'trip_islet_skiff_joint',
    period,
    57,
    (u, a) => ({
      p: [0.56 + 0.252 * Math.cos(a), 0.312 + 0.05 * Math.sin(a * 3) - 0.953, 0.328 + 0.117 * Math.sin(a)],
      spin: [0, 29 * Math.cos(a), 4 * Math.cos(a * 3)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.072, 0.156, -0.199], period, 0.319, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/islet_skiff',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 806,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
