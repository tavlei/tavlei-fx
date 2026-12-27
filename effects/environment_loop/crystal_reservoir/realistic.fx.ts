// A giant cut crystal revolves between the shoulders of a copper pumping station.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('wonder_crystal_reservoir', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_crystal_reservoir_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.328 + 0.13 * Math.sin(2 * a) - 0.953, 0], spin: [0, -360 * u, 5 * Math.sin(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.357, 0.147], period, 0.69, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/crystal_reservoir',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 417,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
