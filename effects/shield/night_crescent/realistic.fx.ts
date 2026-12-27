// A silver crescent cradles two bright stars on an oval plate.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('night_crescent', 'vine_lash', 3.15, -21, 4, '#6a2ebd', '#e99bff', -1, 21),
];
export default defineEffect({
  id: 'shield/night_crescent',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1396,
  duration: 3.15,
  phases: phases(['loop', 3.15], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
