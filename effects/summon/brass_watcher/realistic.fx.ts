// A floating brass automaton with a large iris and four hinged stabilizers.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('watcher', 'hover', 1.103, 14, 0.667, 0.55, '#328286', '#ffdb7a', 'mote')];
export default defineEffect({
  id: 'summon/brass_watcher',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.818,
  phases: phases(['anticipation', 0.55], ['release', 2.267], ['dissipation', 2.818]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
