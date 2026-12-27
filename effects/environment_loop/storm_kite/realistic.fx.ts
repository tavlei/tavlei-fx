// A diamond kite leans in gusts above a line of windbreak trees.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('trip_storm_kite', period, 3.079),
  ...clockwork(
    'joint',
    'trip_storm_kite_joint',
    period,
    54,
    (u, a) => ({ p: [-0.411, 0.684 - 0.953, 0.375], spin: [0, 14 * Math.cos(a), 15 * Math.sin(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.415, -0.281, 0.532], period, 0.238, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/storm_kite',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 811,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
