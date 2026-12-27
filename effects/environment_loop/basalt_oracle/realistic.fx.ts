// A luminous standing eye blinks slowly over a volcanic rift between tilted stone fangs.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('wonder_basalt_oracle', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_basalt_oracle_joint',
    period,
    60,
    (u, a) => ({
      p: [0, 1.466 - 0.953, 0.209],
      spin: [85 * Math.pow((1 - Math.cos(a)) * 0.5, 9), 21 * Math.sin(a), 0],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.339, 0.386], period, 0.71, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/basalt_oracle',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 409,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
