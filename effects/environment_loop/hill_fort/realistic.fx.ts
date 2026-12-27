// A redoubt on a ridge with crenellations and a heavy counterweighted throwing arm.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('wonder_hill_fort', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_hill_fort_joint',
    period,
    54,
    (u, a) => ({ p: [0, 1.704 - 0.953, 0.197], spin: [0, 0, -33 + 43 * Math.sin(a + 0.39 * Math.sin(a))] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.032, 0.754], period, 0.31, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/hill_fort',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 413,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
