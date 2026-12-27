// A river otter cradling a pearl between its front paws.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('otter', 'rear', 1.137, 12, 0.297, 0.55, '#278199', '#9bfafa', 'spray')];
export default defineEffect({
  id: 'summon/river_otter',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.818,
  phases: phases(['anticipation', 0.55], ['release', 2.267], ['dissipation', 2.818]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
