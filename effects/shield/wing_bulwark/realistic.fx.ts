// A low pointed buckler carries a spread of four feathers on either side.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('wing_bulwark', 'cinder_claw', 3, -29, 8, '#6a2ebd', '#e99bff', -57, 21)];
export default defineEffect({
  id: 'shield/wing_bulwark',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1388,
  duration: 3,
  phases: phases(['loop', 3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
