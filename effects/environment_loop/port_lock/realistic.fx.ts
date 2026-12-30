// A canal lock lifts a narrowboat and its water surface between depth gauges.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('trip_port_lock', period, 3.079),
  ...clockwork(
    'joint',
    'trip_port_lock_joint',
    period,
    54,
    (u, a) => ({ p: [0, 0.672 - 0.352 * Math.cos(a) - 0.953, 0.191], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [1.163, 0.814, -0.113], period, 0.287, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/port_lock',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 805,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
