// An opening clam above three smaller sand-worn shells.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'shells',
    1.039,
    1.117,
    '#9872dd',
    '#fffce3',
    [
      { x: 0.071, size: 0.568, z: 0.343, yaw: -31, lean: 12 },
      { x: 0.4606, size: 0.6544, z: -0.343, yaw: 31, lean: -12 },
      { x: 0.8502, size: 0.7408, z: 0.343, yaw: -31, lean: 12 },
      { x: 1.2398, size: 0.8272, z: -0.343, yaw: 31, lean: -12 },
      { x: 1.6294, size: 0.9136, z: 0.343, yaw: -31, lean: 12 },
      { x: 2.019, size: 1, z: -0.343, yaw: 31, lean: -12 },
    ],
    'foam',
  ),
];
export default defineEffect({
  id: 'line_wave/pearl_bank',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.675,
  phases: phases(['anticipation', 0.25], ['travel', 1.289], ['impact', 1.581], ['dissipation', 2.675]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
