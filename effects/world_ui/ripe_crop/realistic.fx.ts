// A ripening ear of grain bending back and forth.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('harvest', 2.6, '#327d33', '#9bfd97', 'orbit', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/ripe_crop',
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
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
