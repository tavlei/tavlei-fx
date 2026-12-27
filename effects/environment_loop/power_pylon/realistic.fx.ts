// A turbine runs between opposing coils at the crown of an open truss tower.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('post_power_pylon', period, 3.079),
  ...clockwork(
    'joint',
    'post_power_pylon_joint',
    period,
    60,
    (u, a) => ({ p: [0, 2.27 - 0.953, 0.187], spin: [0, 0, -720 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.32, 0.288], period, 0.517, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/power_pylon',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 615,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
