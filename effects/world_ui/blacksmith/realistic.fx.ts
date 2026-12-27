// A hammer falls on an anvil and throws three bright chips.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('anvil', 1.6, '#a95b25', '#ffd56b', 'alarm', 2.412, 0.293)];
export default defineEffect({
  id: 'world_ui/blacksmith',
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
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
