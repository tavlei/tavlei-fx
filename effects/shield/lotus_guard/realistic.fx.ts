// Four blades of a lotus flower overhang the corners of a small round shield.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('lotus_guard', 'pressure_valve', 2.7, -17, 8, '#c9301b', '#ffe083', 27, 17),
];
export default defineEffect({
  id: 'shield/lotus_guard',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1400,
  duration: 2.7,
  phases: phases(['loop', 2.7], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
