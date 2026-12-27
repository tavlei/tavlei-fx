// A leader steps forward in front of two companions.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('squad', 2.4, '#327d33', '#9bfd97', 'gate', 2.273, 0.368)];
export default defineEffect({
  id: 'world_ui/party_join',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.08,
  phases: phases(['intro', 0.2], ['loop', 2.6], ['outro', 3.08]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
