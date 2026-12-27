// A bristling forest boar with flared ivory tusks and a warm amber ridge.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('tusk', 'bound', 1.163, -29, 0.391, 0.55, '#ad6524', '#ffe085', 'leaf')];
export default defineEffect({
  id: 'summon/forest_boar',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.818,
  phases: phases(['anticipation', 0.55], ['release', 2.267], ['dissipation', 2.818]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
