// A low cream-striped badger carrying a burrowing pick on its back.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('badger', 'stamp', 1.247, 18, 0.398, 0.7, '#7a593e', '#f6ce8d', 'shard')];
export default defineEffect({
  id: 'summon/miner_badger',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.968,
  phases: phases(['anticipation', 0.7], ['release', 2.417], ['dissipation', 2.968]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
