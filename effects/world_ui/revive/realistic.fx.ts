// A green heart expanding around a steady cross.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('revive', 1.6, '#327d33', '#9bfd97', 'pin', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/revive',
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
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
