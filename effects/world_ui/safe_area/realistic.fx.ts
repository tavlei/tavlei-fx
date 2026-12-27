// A pair of plated chevrons slide up the face of a shield.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('safety', 2.6, '#304cbe', '#61f4fa', 'gate', 2.273, 0.368)];
export default defineEffect({
  id: 'world_ui/safe_area',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.28,
  phases: phases(['intro', 0.2], ['loop', 2.8], ['outro', 3.28]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
