// Water rolls out from a triple-span aqueduct onto a narrow paddle wheel.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('wonder_stone_aqueduct', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_stone_aqueduct_joint',
    period,
    63,
    (u, a) => ({ p: [0, 0.788 - 0.953, 0.537], spin: [0, 0, -360 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.6, 0.924, 0.092], period, 0.59, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/stone_aqueduct',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 410,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
