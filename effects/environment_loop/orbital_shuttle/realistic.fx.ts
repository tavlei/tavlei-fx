// A winged research shuttle clears a three storey gantry and its exhaust pit.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('trip_orbital_shuttle', period, 3.079),
  ...clockwork(
    'joint',
    'trip_orbital_shuttle_joint',
    period,
    69,
    (u, a) => ({
      p: [0.232 + 0.107 * Math.cos(a), 0.529 + 0.412 * (1 - Math.cos(a)) - 0.953, 0.316],
      spin: [0, 19 * Math.sin(a), -5 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.221, -0.537, 0.302], period, 0.613, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/orbital_shuttle',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 816,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
