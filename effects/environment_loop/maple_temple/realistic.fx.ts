// A lacquered prayer drum spins inside a two-storey maple shrine.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('peak_maple_temple', period, 3.079),
  ...clockwork(
    'joint',
    'peak_maple_temple_joint',
    period,
    60,
    (u, a) => ({ p: [0, 1.173 - 0.953, 0], spin: [0, 360 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.222, 0.419], period, 0.349, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/maple_temple',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1559,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
