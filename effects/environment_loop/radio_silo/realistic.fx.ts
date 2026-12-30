// Four flat antenna panels turn above a short octagonal silo.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('post_radio_silo', period, 3.079),
  ...clockwork(
    'joint',
    'post_radio_silo_joint',
    period,
    66,
    (u, a) => ({ p: [0, 2.024 - 0.953, 0], spin: [0, -360 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.764, 0.026], period, 0.377, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/radio_silo',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 629,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
