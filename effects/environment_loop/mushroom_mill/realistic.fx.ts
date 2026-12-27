// A polka-dot roof shelters a little flour mill and its six vanes.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('peak_mushroom_mill', period, 3.079),
  ...clockwork(
    'joint',
    'peak_mushroom_mill_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.522 - 0.953, 0.961], spin: [0, 0, 360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.101, 0.706], period, 0.388, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/mushroom_mill',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1573,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
