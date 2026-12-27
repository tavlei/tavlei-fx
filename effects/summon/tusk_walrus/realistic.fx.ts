// A whiskered walrus with two ivory tusks resting on broad flippers.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('walrus', 'stamp', 1.216, -22, 0.471, 0.75, '#357fbf', '#d2faff', 'spray')];
export default defineEffect({
  id: 'summon/tusk_walrus',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 3.018,
  phases: phases(['anticipation', 0.75], ['release', 2.467], ['dissipation', 3.018]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
