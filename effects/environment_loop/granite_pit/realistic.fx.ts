// A timber derrick hoists a block out of a stepped granite quarry.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('peak_granite_pit', period, 3.079),
  ...clockwork(
    'joint',
    'peak_granite_pit_joint',
    period,
    60,
    (u, a) => ({
      p: [0.681, 1.372 + 0.314 * Math.cos(a) - 0.953, 0.157],
      spin: [0, 13 * Math.sin(a), 2 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.68, 1.328, -0.145], period, 0.247, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/granite_pit',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1553,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
