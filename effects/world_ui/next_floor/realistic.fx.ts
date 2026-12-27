// A stepping light ascends four stairs toward a stone doorway.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('stairs', 2.4, '#53289a', '#ef99ff', 'step', 2.156, 0.293)];
export default defineEffect({
  id: 'world_ui/next_floor',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.08,
  phases: phases(['intro', 0.2], ['loop', 2.6], ['outro', 3.08]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
