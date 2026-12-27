// An escaping ghost peeks out of a ragged, fluttering sheet.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('little_ghost', ['#dfdefe', '#877de5', '#5336a9'], 1.13, 6, -0.651, 1.198, 0),
];
export default defineEffect({
  id: 'death/little_ghost',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 603,
  duration: 1.499,
  phases: phases(['impact', 0.471], ['linger', 1.13], ['dissipation', 1.499]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
