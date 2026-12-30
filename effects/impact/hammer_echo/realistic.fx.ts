// A heavy horizontal blow squeezes the shock front flat and sends four chips skidding outward.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('hammer_echo', '#f36d21', '#fff3b6', 0.853, [0, 19, 157, 187], 0.21, true),
  ...at(
    [0, 0.281, 0],
    part({
      id: 'soot',
      phase: 'impact',
      lifetime: 0.762,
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
  id: 'impact/hammer_echo',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 917,
  duration: 1.129,
  phases: phases(['impact', 0.369], ['dissipation', 1.129]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
