// A butterfly circles the copper roof of a glass-fronted lodge.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('peak_butterfly_lodge', period, 3.079),
  ...clockwork(
    'joint',
    'peak_butterfly_lodge_joint',
    period,
    63,
    (u, a) => ({
      p: [0.686 * Math.sin(a), 1.738 + 0.322 * Math.cos(2 * a) - 0.953, 0.684 + 0.094 * Math.cos(a)],
      spin: [14 * Math.sin(4 * a), 33 * Math.sin(3 * a), 17 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.324, 0.705], period, 0.319, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/butterfly_lodge',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1554,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
