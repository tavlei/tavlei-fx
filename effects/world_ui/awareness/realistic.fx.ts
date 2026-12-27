// An iris turning left then blinking behind its eyelids.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('watch', 2.8, '#53289a', '#ef99ff', 'scan', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/awareness',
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
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
