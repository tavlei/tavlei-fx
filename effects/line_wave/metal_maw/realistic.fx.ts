// Twin rows of teeth mounted on a metal jaw with two large outer tusks.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'jaws',
    0.814,
    0.738,
    '#bd5a24',
    '#ffe6b3',
    [
      { x: 0.071, size: 0.583, z: 0.095, yaw: -7, roll: 13 },
      { x: 0.4606, size: 0.7012, z: -0.095, yaw: -21, roll: -13 },
      { x: 0.8502, size: 0.8194, z: 0.095, yaw: -7, roll: 13 },
      { x: 1.2398, size: 0.9376, z: -0.095, yaw: -21, roll: -13 },
      { x: 1.6294, size: 1.0558, z: 0.095, yaw: -7, roll: 13 },
      { x: 2.019, size: 1.174, z: -0.095, yaw: -21, roll: -13 },
    ],
    'stone',
  ),
];
export default defineEffect({
  id: 'line_wave/metal_maw',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.071,
  phases: phases(['anticipation', 0.25], ['travel', 1.064], ['impact', 1.356], ['dissipation', 2.071]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
