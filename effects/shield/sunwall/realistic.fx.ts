// A fluted sun disk catches the hit in a central enamel lens.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('sunwall', 'ice_crush', 2.4, -13, 4, '#c9301b', '#ffe083', -85, 17)];
export default defineEffect({
  id: 'shield/sunwall',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1384,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
