// Four square ports open around a luminous core with two horizontal exhaust jets.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('pressure_valve', '#ff5e00', '#fffcbd', 0.953, [0, 7, 173, 181, 92, 269], 0.026, true),
  ...at(
    [0, 0.281, 0],
    part({
      id: 'soot',
      phase: 'impact',
      lifetime: 0.851,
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
  id: 'impact/pressure_valve',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 935,
  duration: 1.229,
  phases: phases(['impact', 0.369], ['dissipation', 1.229]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
