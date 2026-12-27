// A squared iron hide with curled horns stubbornly turns aside a hit.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('stone_ram', 'solar_scar', 2.55, -25, 6, '#bb5c2b', '#76f5de', -29, 17)];
export default defineEffect({
  id: 'shield/stone_ram',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1392,
  duration: 2.55,
  phases: phases(['loop', 2.55], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
