// An hourglass silhouette breaks at its waist and winds a violet hand backwards.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('hour_crack', '#8e29e1', '#f698ff', 1.032, [57, 77, 117, 233, 278, 314], 0.08),
];
export default defineEffect({
  id: 'impact/hour_crack',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 938,
  duration: 1.308,
  phases: phases(['impact', 0.369], ['dissipation', 1.308]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
