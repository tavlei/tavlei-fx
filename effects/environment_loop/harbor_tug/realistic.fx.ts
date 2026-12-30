// A tire-fender tug shuttles along stacks of containers on a quay.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('trip_harbor_tug', period, 3.079),
  ...clockwork(
    'joint',
    'trip_harbor_tug_joint',
    period,
    69,
    (u, a) => ({
      p: [0.774 * Math.sin(a), 0.298 + 0.037 * Math.cos(3 * a) - 0.953, 0.36],
      spin: [0, -15 * Math.cos(a), 5 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.916, 0.814, -0.314], period, 0.322, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/harbor_tug',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 804,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
