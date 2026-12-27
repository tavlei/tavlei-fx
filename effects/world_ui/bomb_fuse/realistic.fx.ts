// The last spark moves along a coiled fuse above a round bomb.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('timer', 1.6, '#982e31', '#ff735b', 'alarm', 2.412, 0.293)];
export default defineEffect({
  id: 'world_ui/bomb_fuse',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 2.28,
  phases: phases(['intro', 0.2], ['loop', 1.8], ['outro', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
