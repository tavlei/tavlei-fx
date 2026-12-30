// A runway control mast sweeps two beams above a lined tarmac and airport terminal.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('trip_runway_beacon', period, 3.079),
  ...clockwork(
    'joint',
    'trip_runway_beacon_joint',
    period,
    66,
    (u, a) => ({ p: [-0.645, 2.128 - 0.953, -0.336], spin: [0, 360 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.651, 0.665, 0.155], period, 0.481, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/runway_beacon',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 815,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
