// A rake of three marks pulls a spray of hot coals up and to the right.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('cinder_claw', '#ec261c', '#ffc822', 0.771, [25, 31, 54, 70, 87], 0.166, true),
  ...at(
    [0, 0.281, 0],
    part({
      id: 'soot',
      phase: 'impact',
      lifetime: 0.689,
      size: 3.092,
      sizeOverLifetime: [
        [0, 0.943],
        [0.375, 1],
        [1, 1.085],
      ],
      color: gradient(
        [0, '#181321', 0.921],
        [0.35, '#181321', 0.962],
        [0.668, '#181321', 0.886],
        [1, '#181321', 0],
      ),
      render: paint('soft_circle', -3),
    }),
  ),
];
export default defineEffect({
  id: 'impact/cinder_claw',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 923,
  duration: 1.047,
  phases: phases(['impact', 0.369], ['dissipation', 1.047]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
