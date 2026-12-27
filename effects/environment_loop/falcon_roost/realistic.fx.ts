// A falcon banks in front of a pair of watch perches.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('peak_falcon_roost', period, 3.079),
  ...clockwork(
    'joint',
    'peak_falcon_roost_joint',
    period,
    60,
    (u, a) => ({
      p: [0.626 * Math.cos(a), 1.551 + 0.287 * Math.sin(2 * a) - 0.953, 0.657],
      spin: [11 * Math.sin(2 * a), 19 * Math.sin(a), 31 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.016, -0.272, 0.346], period, 0.242, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/falcon_roost',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1565,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
