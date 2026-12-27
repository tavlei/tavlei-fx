// An acorn scout with a leaf-shaped shield and bark helmet.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('acorn', 'rear', 1.121, -19, 0.317, 0.65, '#4d813c', '#fed580', 'leaf')];
export default defineEffect({
  id: 'summon/acorn_scout',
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
