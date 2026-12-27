// A night wyvern with a spade tail, paired fangs and an illuminated throat.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('wyrmling', 'swoop', 0.98, 0, 0.707, 0.6, '#692ca3', '#fa78df', 'shard')];
export default defineEffect({
  id: 'summon/night_wyvern',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.868,
  phases: phases(['anticipation', 0.6], ['release', 2.317], ['dissipation', 2.868]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
