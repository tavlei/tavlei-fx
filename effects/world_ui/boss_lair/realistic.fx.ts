// A skull with a horned crown and narrowing eyes.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('boss', 2.2, '#982e31', '#ff735b', 'alarm', 2.412, 0.293)];
export default defineEffect({
  id: 'world_ui/boss_lair',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 2.88,
  phases: phases(['intro', 0.2], ['loop', 2.4], ['outro', 2.88]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
