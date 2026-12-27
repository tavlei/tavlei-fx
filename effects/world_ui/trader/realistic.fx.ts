// A striped awning with a shop bell that swings above a counter.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('shop', 2.4, '#a95b25', '#ffd56b', 'gate', 2.273, 0.368)];
export default defineEffect({
  id: 'world_ui/trader',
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
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
