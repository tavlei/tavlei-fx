// A roll-cage buggy bounces alongside a pair of eroded stone mesas.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('trip_dune_buggy', period, 3.079),
  ...clockwork(
    'joint',
    'trip_dune_buggy_joint',
    period,
    57,
    (u, a) => ({
      p: [0.833 * Math.cos(a), 0.446 + 0.047 * Math.sin(6 * a) - 0.953, 0.33],
      spin: [0, 0, 7 * Math.cos(4 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.167, -0.057, -0.102], period, 0.38, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/dune_buggy',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 800,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
