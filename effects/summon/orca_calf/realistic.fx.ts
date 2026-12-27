// A young orca with white eye spots and an upturned fluke.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('orca', 'swim', 1.283, 54, 0.643, 0.6, '#3569c7', '#bdffff', 'spray')];
export default defineEffect({
  id: 'summon/orca_calf',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.868,
  phases: phases(['anticipation', 0.6], ['release', 2.317], ['dissipation', 2.868]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
