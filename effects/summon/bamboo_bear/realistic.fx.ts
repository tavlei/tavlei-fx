// A round mountain bear in a bamboo hat with a tall bamboo shoot.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('panda', 'rear', 1.061, -23, 0.314, 0.6, '#51a040', '#fffa9c', 'leaf')];
export default defineEffect({
  id: 'summon/bamboo_bear',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.868,
  phases: phases(['anticipation', 0.6], ['release', 2.317], ['dissipation', 2.868]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
