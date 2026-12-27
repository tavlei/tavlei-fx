// A pond toad perched on a lily pad under a tiny golden crown.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('toad', 'bound', 1.108, -18, 0.637, 0.65, '#288c72', '#d6fa7e', 'spray')];
export default defineEffect({
  id: 'summon/pond_king',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.918,
  phases: phases(['anticipation', 0.65], ['release', 2.367], ['dissipation', 2.918]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
