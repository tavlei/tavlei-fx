// A gold plough clears the road beneath a pair of snowy peaks.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('trip_snow_rescue', period, 3.079),
  ...clockwork(
    'joint',
    'trip_snow_rescue_joint',
    period,
    63,
    (u, a) => ({ p: [0.781 * Math.sin(a), 0.357 - 0.953, 0.311], spin: [0, 0, 1.5 * Math.cos(6 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [1.348, -0.108, -0.26], period, 0.299, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/snow_rescue',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 796,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
