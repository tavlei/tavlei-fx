// A compact rocket throttles up between two red service arms with a pulsing nozzle.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('post_launch_bay', period, 3.079),
  ...clockwork(
    'joint',
    'post_launch_bay_joint',
    period,
    57,
    (u, a) => ({
      p: [0, 0.929 + 0.139 * Math.sin(a) + 0.031 * Math.sin(5 * a) - 0.953, 0.115],
      spin: [0, 4 * Math.sin(a), 2 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.374, 0.148], period, 0.894, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/launch_bay',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 614,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
