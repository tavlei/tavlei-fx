// A slender glider banks into a thermal above three chalk ridges.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('trip_ridge_glider', period, 3.079),
  ...clockwork(
    'joint',
    'trip_ridge_glider_joint',
    period,
    57,
    (u, a) => ({
      p: [0.562 * Math.sin(a), 1.947 + 0.224 * Math.cos(2 * a) - 0.953, 0.418 + 0.172 * Math.cos(a)],
      spin: [8 * Math.sin(2 * a), 18 * Math.cos(a), 22 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.193, -0.317, 0.531], period, 0.269, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/ridge_glider',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 812,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
