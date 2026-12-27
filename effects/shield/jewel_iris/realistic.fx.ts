// An all-seeing eye is set in a faceted floating diamond.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('jewel_iris', 'ruby_spall', 2.7, 29, 7, '#6a2ebd', '#e99bff', -22, 18)];
export default defineEffect({
  id: 'shield/jewel_iris',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1393,
  duration: 2.7,
  phases: phases(['loop', 2.7], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
