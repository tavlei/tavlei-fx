// A smiling salamander with pink feathery gills and a translucent fin.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('axolotl', 'swim', 1.236, -31, 0.428, 0.65, '#55a0bb', '#ffbfd1', 'spray')];
export default defineEffect({
  id: 'summon/reef_axolotl',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.918,
  phases: phases(['anticipation', 0.65], ['release', 2.367], ['dissipation', 2.918]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
