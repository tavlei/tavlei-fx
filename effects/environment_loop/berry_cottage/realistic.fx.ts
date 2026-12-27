// A round berry cottage with a door that swings outward on its hinges.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('peak_berry_cottage', period, 3.079),
  ...clockwork(
    'joint',
    'peak_berry_cottage_joint',
    period,
    54,
    (u, a) => ({ p: [-0.226, 0.489 - 0.953, 0.745], spin: [0, -33 + 33 * Math.cos(a), 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.489, 0.196, 0.567], period, 0.241, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/berry_cottage',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1569,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
