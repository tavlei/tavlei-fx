// Counter-moving car and weight on two lift cables.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('lift', 2.8, '#ad7521', '#ffda92', 'step', 2.156, 0.293)];
export default defineEffect({
  id: 'world_ui/elevator',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.48,
  phases: phases(['intro', 0.2], ['loop', 3], ['outro', 3.48]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
