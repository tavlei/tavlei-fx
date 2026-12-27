// An ivory gryphon with a hooked beak, two low ears and golden greaves.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('gryphon', 'glide', 1.031, 0, 0.773, 0.7, '#b5722f', '#fff5c5', 'mote')];
export default defineEffect({
  id: 'summon/cloud_gryphon',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.968,
  phases: phases(['anticipation', 0.7], ['release', 2.417], ['dissipation', 2.968]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
