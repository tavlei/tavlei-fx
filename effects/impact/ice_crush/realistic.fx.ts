// Two snowflake fractures interlock and throw six splinters off the rim.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('ice_crush', '#2163f2', '#97fff8', 0.912, [28, 86, 145, 214, 269, 328], 0.096),
];
export default defineEffect({
  id: 'impact/ice_crush',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 919,
  duration: 1.188,
  phases: phases(['impact', 0.369], ['dissipation', 1.188]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
