// Two toll towers supporting a lit bridge and a pivoting barrier. The red and cream barrier opens and rests briefly at either limit.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_gate', period, 2.984),
  ...clockwork(
    'joint',
    'guild_barrier',
    period,
    72,
    (u, a) => ({ p: [-0.92, 0.759 - 0.953, 0.753], spin: [0, 0, 39 - 36 * Math.tanh(2.682 * Math.cos(a))] }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('light', [-0.933, -0.18, 0.826], period, 0.749, pulseTone('#ff7542', '#ffcb72', 0.374, 0.84)),
  ...lamplight('bridge', [0, 0.629, 0.158], period, 1.099, pulseTone('#ffd267', '#ff9841', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/tollgate',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
