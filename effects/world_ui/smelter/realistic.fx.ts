// Heat waves above a glowing smelting pot.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('forge', 1.8, '#a95b25', '#ffd56b', 'pin', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/smelter',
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
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
