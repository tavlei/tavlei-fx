// Two square pylons carry a carved lintel and a suspended winged scarab with turquoise inlays.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('wonder_saffron_arch', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_saffron_arch_joint',
    period,
    57,
    (u, a) => ({ p: [0, 1.086 - 0.953, 0.096], spin: [0, 44 * Math.sin(a), 9 * Math.cos(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.138, 0.143], period, 0.55, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/saffron_arch',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 414,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
