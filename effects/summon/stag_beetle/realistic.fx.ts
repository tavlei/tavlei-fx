// An armoured beetle with forked mandibles, six legs and a split carapace.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...escort('stag_beetle', 'crawl', 1.293, 14, 0.145, 0.65, '#39774f', '#ebe876', 'mote'),
];
export default defineEffect({
  id: 'summon/stag_beetle',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.918,
  phases: phases(['anticipation', 0.65], ['release', 2.367], ['dissipation', 2.918]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
