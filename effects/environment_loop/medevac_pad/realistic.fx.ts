// A rescue helicopter runs up its three blades on the roof of a rural clinic.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('trip_medevac_pad', period, 3.079),
  ...clockwork(
    'joint',
    'trip_medevac_pad_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.912 - 0.953, 0], spin: [0, 720 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.055, 0.444, -0.461], period, 0.363, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/medevac_pad',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 809,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
