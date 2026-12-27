// A crested firebird with three long split tail feathers.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('firebird', 'glide', 1.04, 0, 0.947, 0.8, '#ed631d', '#ffee8b', 'ember')];
export default defineEffect({
  id: 'summon/ember_phoenix',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 3.068,
  phases: phases(['anticipation', 0.8], ['release', 2.517], ['dissipation', 3.068]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
