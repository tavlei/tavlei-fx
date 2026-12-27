// Long flukes and a narrow shank frame a pair of studded crossbars.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('royal_anchor', 'gyro_bash', 2.55, -21, 8, '#bb5c2b', '#76f5de', 69, 23)];
export default defineEffect({
  id: 'shield/royal_anchor',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1406,
  duration: 2.55,
  phases: phases(['loop', 2.55], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
