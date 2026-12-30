// Orbital cabins travel along a rim mounted between two concrete uprights.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('post_colony_centrifuge', period, 3.079),
  ...clockwork(
    'joint',
    'post_colony_centrifuge_joint',
    period,
    54,
    (u, a) => ({ p: [0, 1.456 - 0.953, 0.43], spin: [0, 0, 180 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.503, 0.531], period, 0.619, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/colony_centrifuge',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 631,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
