// A giant quill leans back and forth over an illuminated manuscript.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('peak_feather_archive', period, 3.079),
  ...clockwork(
    'joint',
    'peak_feather_archive_joint',
    period,
    63,
    (u, a) => ({
      p: [0.523 + 0.194 * Math.sin(a), 0.994 + 0.058 * Math.cos(4 * a) - 0.953, 0.403],
      spin: [0, 0, 11 * Math.sin(3 * a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.959, -0.341, 0.471], period, 0.265, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/feather_archive',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1560,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
