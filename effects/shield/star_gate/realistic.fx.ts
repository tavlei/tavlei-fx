// A seven-sided door with three nested loops seals the central keyhole.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('star_gate', 'gold_tooth', 3.3, -13, 6, '#6a2ebd', '#e99bff', 55, 21)];
export default defineEffect({
  id: 'shield/star_gate',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1404,
  duration: 3.3,
  phases: phases(['loop', 3.3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
