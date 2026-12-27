// A pair of crossing wheat stems and two long blade leaves.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'harvest',
    1.12,
    1.19,
    '#a69b29',
    '#ffde56',
    [
      { x: 0.071, size: 0.522, yaw: 0, lean: 4, roll: 21 },
      { x: 0.3145, size: 0.5669, z: 0.2996, yaw: -23, lean: -4, roll: 19.5407 },
      { x: 0.558, size: 0.6118, z: -0.1795, yaw: -46, lean: 4, roll: 15.3655 },
      { x: 0.8015, size: 0.6566, z: -0.1921, yaw: -69, lean: -4, roll: 9.0547 },
      { x: 1.045, size: 0.7015, z: 0.2945, yaw: -92, lean: 4, roll: 1.4855 },
      { x: 1.2885, size: 0.7464, z: 0.0156, yaw: -115, lean: -4, roll: -6.2902 },
      { x: 1.532, size: 0.7913, z: -0.3039, yaw: -138, lean: 4, roll: -13.1916 },
      { x: 1.7755, size: 0.8361, z: 0.1664, yaw: -161, lean: -4, roll: -18.2597 },
      { x: 2.019, size: 0.881, z: 0.2042, yaw: -184, lean: 4, roll: -20.7898 },
    ],
    'petal',
  ),
];
export default defineEffect({
  id: 'line_wave/gold_field',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.829,
  phases: phases(['anticipation', 0.25], ['travel', 1.37], ['impact', 1.662], ['dissipation', 2.829]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
