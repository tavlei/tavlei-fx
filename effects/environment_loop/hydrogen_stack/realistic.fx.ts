// Two storage tanks flank an illuminated pressure gauge with a fluttering needle.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('post_hydrogen_stack', period, 3.079),
  ...clockwork(
    'joint',
    'post_hydrogen_stack_joint',
    period,
    69,
    (u, a) => ({ p: [0, 0.8 - 0.953, 0.733], spin: [0, 0, 51 * Math.sin(a) + 13 * Math.sin(4 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.156, 0.826], period, 0.239, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/hydrogen_stack',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 636,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
