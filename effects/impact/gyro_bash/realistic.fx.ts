// A rotating notched wheel stops abruptly and sheds four bright pins.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('gyro_bash', '#1b53ef', '#00fffe', 0.826, [36, 128, 217, 311], 0.038),
];
export default defineEffect({
  id: 'impact/gyro_bash',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 929,
  duration: 1.102,
  phases: phases(['impact', 0.369], ['dissipation', 1.102]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
