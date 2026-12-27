// A close splash opens to a lopsided foam ring with droplets that sag as they cool.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('acid_spit', '#8ab414', '#ebff52', 0.969, [0, 31, 77, 116, 161, 179], 0.327),
];
export default defineEffect({
  id: 'impact/acid_spit',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 937,
  duration: 1.245,
  phases: phases(['impact', 0.369], ['dissipation', 1.245]),
  motion: { kind: 'none' },
  defaultElement: 'acid',
  elements: colors('acid'),
  emitters,
});
