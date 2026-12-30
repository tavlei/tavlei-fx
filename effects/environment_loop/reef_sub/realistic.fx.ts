// A riveted yellow submersible surfaces along a branching coral ledge.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('trip_reef_sub', period, 3.079),
  ...clockwork(
    'joint',
    'trip_reef_sub_joint',
    period,
    63,
    (u, a) => ({
      p: [0.537 * Math.sin(a), 0.41 + 0.138 * Math.cos(2 * a) - 0.953, 0.389],
      spin: [0, 10 * Math.sin(a), 6 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.394, 0.845, -0.383], period, 0.325, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/reef_sub',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 802,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
