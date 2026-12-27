// A tilted tongue of flame glows within a segmented stone barricade.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('vigil_flame', 'ink_spill', 3.15, 29, 5, '#c9301b', '#ffe083', 48, 20)];
export default defineEffect({
  id: 'shield/vigil_flame',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1403,
  duration: 3.15,
  phases: phases(['loop', 3.15], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
