// The red paddle of a twin stack packet boat turns under a white railing.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('trip_river_paddle', period, 3.079),
  ...clockwork(
    'joint',
    'trip_river_paddle_joint',
    period,
    66,
    (u, a) => ({ p: [0.077, 0.576 - 0.953, 0.515], spin: [0, 0, -360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.016, 0.473, 0.314], period, 0.352, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/river_paddle',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 803,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
