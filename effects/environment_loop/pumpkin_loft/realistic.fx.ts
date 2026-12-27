// A crow rocks on the bent stalk of a pumpkin-shaped home.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('peak_pumpkin_loft', period, 3.079),
  ...clockwork(
    'joint',
    'peak_pumpkin_loft_joint',
    period,
    66,
    (u, a) => ({ p: [0.401, 1.994 - 0.953, 0], spin: [0, 19 * Math.cos(a), 17 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.451, 0.227, 0.812], period, 0.283, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/pumpkin_loft',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1561,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
