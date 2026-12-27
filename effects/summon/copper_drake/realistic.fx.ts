// A copper hatchling with a gold breastplate, short tusks and a curled tail.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('drake', 'swoop', 0.935, 0, 0.827, 0.55, '#dc5c1f', '#ffed91', 'ember')];
export default defineEffect({
  id: 'summon/copper_drake',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.818,
  phases: phases(['anticipation', 0.55], ['release', 2.267], ['dissipation', 2.818]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
