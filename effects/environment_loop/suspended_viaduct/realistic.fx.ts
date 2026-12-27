// A copper tram with glass windows travels between two high trestles over a ravine.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('wonder_suspended_viaduct', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_suspended_viaduct_joint',
    period,
    63,
    (u, a) => ({ p: [0.933 * Math.sin(a), 2.05 - 0.953, 0.696], spin: [0, 0, 5 * Math.sin(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-1.118, 0.736, 0.355], period, 0.34, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/suspended_viaduct',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 404,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
