// A loose smudge splits into sharp black tails and suspended purple beads.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('ink_spill', '#551289', '#d947ea', 1.049, [28, 94, 134, 186, 306, 343], 0.046),
];
export default defineEffect({
  id: 'impact/ink_spill',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 932,
  duration: 1.325,
  phases: phases(['impact', 0.369], ['dissipation', 1.325]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
