// A red parcel shuttles between two ribbed pressure towers.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('post_transfer_pipe', period, 3.079),
  ...clockwork(
    'joint',
    'post_transfer_pipe_joint',
    period,
    60,
    (u, a) => ({ p: [0.847 * Math.cos(a), 1.233 - 0.953, 0.093], spin: [360 * u, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.138, 0.315, 0.422], period, 0.338, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/transfer_pipe',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 633,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
