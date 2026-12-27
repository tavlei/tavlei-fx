// A walking jack-o-lantern with a tall leaf cap and branch arms.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('gourd', 'bound', 1.17, -9, 0.452, 0.6, '#f45019', '#ffde6a', 'ember')];
export default defineEffect({
  id: 'summon/pumpkin_spirit',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.868,
  phases: phases(['anticipation', 0.6], ['release', 2.317], ['dissipation', 2.868]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
