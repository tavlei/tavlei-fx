// A fire watch hut above open timber braces, topped by an oscillating warning horn.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('wonder_fire_watch', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_fire_watch_joint',
    period,
    57,
    (u, a) => ({ p: [0, 2.495 - 0.953, 0], spin: [-7, 60 * Math.sin(a), 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.759, 0.511], period, 0.497, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/fire_watch',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 408,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
