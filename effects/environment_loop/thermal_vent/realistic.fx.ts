// A wide horizontal extractor throws heat from the side of a red furnace.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('post_thermal_vent', period, 3.079),
  ...clockwork(
    'joint',
    'post_thermal_vent_joint',
    period,
    63,
    (u, a) => ({ p: [0, 1.068 - 0.953, 0.533], spin: [0, 0, 360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.127, 0.701], period, 0.625, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/thermal_vent',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 622,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
