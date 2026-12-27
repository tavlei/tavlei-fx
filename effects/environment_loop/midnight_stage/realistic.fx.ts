// A star-spangled night theatre reveals a tiny sailboat on a rocking wave.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('wonder_midnight_stage', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_midnight_stage_joint',
    period,
    60,
    (u, a) => ({
      p: [0.271 * Math.sin(a), 0.578 + 0.077 * Math.cos(2 * a) - 0.953, 0.23],
      spin: [0, 12 * Math.sin(a), 10 * Math.cos(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.28, 0.257, -0.125], period, 0.566, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/midnight_stage',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 415,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
