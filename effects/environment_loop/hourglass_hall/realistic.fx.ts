// A huge gilded hourglass flips between two carved sandstone supports.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('wonder_hourglass_hall', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_hourglass_hall_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.29 - 0.953, 0], spin: [180 * u - 27 * Math.sin(a), 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.338, 0.058], period, 0.558, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/hourglass_hall',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 423,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
