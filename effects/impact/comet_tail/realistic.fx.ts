// A long oblique entry wound collapses into a fan of parting fire trails.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('comet_tail', '#ff301a', '#ffe354', 0.9, [23, 28, 39, 54, 80, 198], 0.126, true),
  ...at(
    [0, 0.281, 0],
    part({
      id: 'soot',
      phase: 'impact',
      lifetime: 0.804,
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
  id: 'impact/comet_tail',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 940,
  duration: 1.176,
  phases: phases(['impact', 0.369], ['dissipation', 1.176]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
