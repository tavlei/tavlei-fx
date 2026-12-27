// A seated sandstone guardian with a striped crown, two bracers and a turning sun key.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('wonder_amber_colossus', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_amber_colossus_joint',
    period,
    57,
    (u, a) => ({ p: [0, 1.348 - 0.953, 0.633], spin: [0, 0, 180 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.386, 0.745], period, 0.493, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/amber_colossus',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 420,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
