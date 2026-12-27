// A silver moon with three twinkling stars over a bed.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('inn', 3.2, '#53289a', '#ef99ff', 'pin', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/rest',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.88,
  phases: phases(['intro', 0.2], ['loop', 3.4], ['outro', 3.88]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
