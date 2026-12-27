// Three broad sails spin on the top of a tapering mast above a power shed.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('peak_wind_turbine', period, 3.079),
  ...clockwork(
    'joint',
    'peak_wind_turbine_joint',
    period,
    57,
    (u, a) => ({ p: [-0.355, 1.728 - 0.953, 0.278], spin: [0, 0, -360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.952, -0.296, -0.19], period, 0.251, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/wind_turbine',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1576,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
