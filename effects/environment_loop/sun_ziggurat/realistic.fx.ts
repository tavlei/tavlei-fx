// A broad stepped sun temple. A turquoise sun disk turns above a central stair.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('wonder_sun_ziggurat', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_sun_ziggurat_joint',
    period,
    57,
    (u, a) => ({ p: [0, 2.326 - 0.953, -0.09], spin: [0, 17 * Math.sin(a), 360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.377, 0.178], period, 0.48, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/sun_ziggurat',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 402,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
