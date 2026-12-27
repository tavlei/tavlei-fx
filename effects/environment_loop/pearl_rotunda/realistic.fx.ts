// A pearl rises inside an open, columned rotunda under a banded dome.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('wonder_pearl_rotunda', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_pearl_rotunda_joint',
    period,
    54,
    (u, a) => ({ p: [0, 1.041 + 0.116 * Math.sin(a) - 0.953, 0.053], spin: [15, 360 * u, 18] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.11, 0.393], period, 0.788, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/pearl_rotunda',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 407,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
