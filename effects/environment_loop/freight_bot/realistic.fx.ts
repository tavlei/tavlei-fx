// A freight droid ferries a strapped canister under a low depot gantry.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('post_freight_bot', period, 3.079),
  ...clockwork(
    'joint',
    'post_freight_bot_joint',
    period,
    60,
    (u, a) => ({ p: [0.846 * Math.sin(a), 0.417 - 0.953, 0.293], spin: [0, 0, 1.3 * Math.sin(6 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.769, 0.204], period, 0.471, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/freight_bot',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 621,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
