// Aurora spires on a frozen plinth surround an ice compass that turns with the wind.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('wonder_ice_citadel', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_ice_citadel_joint',
    period,
    69,
    (u, a) => ({ p: [0, 2.374 - 0.953, -0.102], spin: [0, 22 * Math.sin(a), -360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.417, 0.173], period, 0.46, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/ice_citadel',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 418,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
