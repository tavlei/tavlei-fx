// Opposed tooth marks pinch shut around a short, gritty spray.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('tusk_snap', '#9d4e2d', '#ffdc86', 0.843, [25, 176, 192, 52, 138], 0.414, true),
  ...at(
    [0, 0.281, 0],
    part({
      id: 'soot',
      phase: 'impact',
      lifetime: 0.753,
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
  id: 'impact/tusk_snap',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 921,
  duration: 1.119,
  phases: phases(['impact', 0.369], ['dissipation', 1.119]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
