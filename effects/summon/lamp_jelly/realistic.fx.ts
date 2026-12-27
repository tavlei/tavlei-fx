// A domed sea jelly with trailing beaded tendrils and a hanging lantern.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('jelly', 'hover', 1.121, 9, 0.783, 0.6, '#3278a9', '#7bf3f0', 'spray')];
export default defineEffect({
  id: 'summon/lamp_jelly',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.868,
  phases: phases(['anticipation', 0.6], ['release', 2.317], ['dissipation', 2.868]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
