// A junk rocks at its mooring below a broad eaved pearl house.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('trip_pearl_junk', period, 3.079),
  ...clockwork(
    'joint',
    'trip_pearl_junk_joint',
    period,
    60,
    (u, a) => ({
      p: [0.42 + 0.218 * Math.sin(a), 0.311 + 0.05 * Math.cos(2 * a) - 0.953, 0.437],
      spin: [4 * Math.cos(a), 11 * Math.sin(a), 5.5 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.864, -0.142, -0.191], period, 0.358, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/pearl_junk',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 801,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
