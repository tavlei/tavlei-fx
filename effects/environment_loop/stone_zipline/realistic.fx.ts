// A freely hanging basket rides between two limestone shelves.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('peak_stone_zipline', period, 3.079),
  ...clockwork(
    'joint',
    'peak_stone_zipline_joint',
    period,
    69,
    (u, a) => ({
      p: [0.824 * Math.cos(a), 1.737 + 0.136 * Math.cos(a) - 0.953, 0.194],
      spin: [0, 0, 9 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.307, 0.371], period, 0.316, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/stone_zipline',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1574,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
