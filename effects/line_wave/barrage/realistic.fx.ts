// A short siege tube set into a riveted mount with two brass cheeks.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'cannon',
    1.053,
    1.252,
    '#b8391a',
    '#ffbd53',
    [
      { x: 0.071, size: 0.764, z: 0.425, yaw: -19 },
      { x: 0.558, size: 0.8157, z: -0.425, yaw: 19, roll: -7 },
      { x: 1.045, size: 0.8675, z: 0.425, yaw: -19, roll: -14 },
      { x: 1.532, size: 0.9193, z: -0.425, yaw: 19, roll: -21 },
      { x: 2.019, size: 0.971, z: 0.425, yaw: -19, roll: -28 },
    ],
    'heat',
  ),
];
export default defineEffect({
  id: 'line_wave/barrage',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.824,
  phases: phases(['anticipation', 0.25], ['travel', 1.303], ['impact', 1.595], ['dissipation', 2.824]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
