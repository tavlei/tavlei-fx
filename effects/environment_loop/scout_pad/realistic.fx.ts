// A four-rotor scout surveys the landing pad with a glowing camera.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('post_scout_pad', period, 3.079),
  ...clockwork(
    'joint',
    'post_scout_pad_joint',
    period,
    57,
    (u, a) => ({
      p: [0.331 * Math.sin(a), 1.346 + 0.332 * Math.cos(a) - 0.953, 0.182 * Math.sin(2 * a)],
      spin: [9 * Math.sin(a), 24 * Math.cos(a), -8 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.13, -0.169, -0.611], period, 0.572, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/scout_pad',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 620,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
