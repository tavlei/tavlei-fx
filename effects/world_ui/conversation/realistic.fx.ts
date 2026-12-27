// Two dialogue balloons with an animated typing indicator.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('talk', 1.8, '#304cbe', '#61f4fa', 'orbit', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/conversation',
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
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
