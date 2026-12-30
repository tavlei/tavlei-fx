// A long four-point glint eclipses a halo and showers the hit with gold.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('solar_scar', '#ff8e14', '#fffdd6', 0.886, [25, 74, 112, 154, 223, 315], 0.067),
];
export default defineEffect({
  id: 'impact/solar_scar',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 927,
  duration: 1.162,
  phases: phases(['impact', 0.369], ['dissipation', 1.162]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
