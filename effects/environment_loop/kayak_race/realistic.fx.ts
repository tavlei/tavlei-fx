// A pair of paddlers weave under a suspended slalom gate.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('trip_kayak_race', period, 3.079),
  ...clockwork(
    'joint',
    'trip_kayak_race_joint',
    period,
    63,
    (u, a) => ({
      p: [0.662 * Math.cos(a), 0.316 + 0.04 * Math.sin(4 * a) - 0.953, 0.356 + 0.152 * Math.sin(a)],
      spin: [10 * Math.cos(a * 2), -21 * Math.sin(a), 2 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.727, -0.121], period, 0.416, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/kayak_race',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 808,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
