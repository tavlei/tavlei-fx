// A ruby plate bursts into narrow facets as a diamond-shaped crack opens.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('ruby_spall', '#c1173d', '#ffa2ca', 0.818, [14, 31, 138, 186, 236, 298], 0.079),
];
export default defineEffect({
  id: 'impact/ruby_spall',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 934,
  duration: 1.094,
  phases: phases(['impact', 0.369], ['dissipation', 1.094]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
