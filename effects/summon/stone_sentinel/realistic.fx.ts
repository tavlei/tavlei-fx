// A square stone sentinel with a glowing geode in its chest.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...escort('geode_giant', 'stamp', 1.078, -21, 0.66, 0.8, '#6d6593', '#92efff', 'shard'),
];
export default defineEffect({
  id: 'summon/stone_sentinel',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 3.068,
  phases: phases(['anticipation', 0.8], ['release', 2.517], ['dissipation', 3.068]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
