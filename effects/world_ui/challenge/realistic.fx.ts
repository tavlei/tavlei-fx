// Two swords crossing and glinting at their intersection.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('duel', 1.8, '#982e31', '#ff735b', 'gate', 2.273, 0.368)];
export default defineEffect({
  id: 'world_ui/challenge',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 2.48,
  phases: phases(['intro', 0.2], ['loop', 2], ['outro', 2.48]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
