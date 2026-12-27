// Twin spires frame a turning rose window, with light between its stone tracery.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('wonder_rose_chapel', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_rose_chapel_joint',
    period,
    60,
    (u, a) => ({ p: [0, 1.314 - 0.953, 0.747], spin: [0, 0, 90 * u] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.361, 0.815], period, 0.73, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/rose_chapel',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 403,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
