// A dark whirl folds into itself, separated from the bright rim by a narrow gap.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('well_invert', '#7127d9', '#e985ff', 1.041, [22, 116, 209, 302], 0.026),
];
export default defineEffect({
  id: 'impact/well_invert',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 926,
  duration: 1.317,
  phases: phases(['impact', 0.369], ['dissipation', 1.317]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
