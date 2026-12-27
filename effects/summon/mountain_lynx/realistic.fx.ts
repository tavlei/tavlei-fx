// An alert tuft-eared lynx with a thick collar and three cheek stripes.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('lynx', 'bound', 1.132, -18, 0.547, 0.55, '#426db2', '#c7faff', 'shard')];
export default defineEffect({
  id: 'summon/mountain_lynx',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.818,
  phases: phases(['anticipation', 0.55], ['release', 2.267], ['dissipation', 2.818]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
