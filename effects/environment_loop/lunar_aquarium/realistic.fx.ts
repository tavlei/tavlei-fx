// A small fish swims through the lit tank of an alpine aquarium.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('peak_lunar_aquarium', period, 3.079),
  ...clockwork(
    'joint',
    'peak_lunar_aquarium_joint',
    period,
    69,
    (u, a) => ({
      p: [0.497 * Math.sin(a), 1.248 + 0.267 * Math.cos(2 * a) - 0.953, 0.148],
      spin: [0, 0, 11 * Math.cos(2 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.098, 0.472], period, 0.28, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/lunar_aquarium',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1568,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
