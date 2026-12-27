// A gnarled stem bearing bent thorns and two swollen red buds.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'briar',
    1.053,
    0.971,
    '#1d7952',
    '#eff887',
    [
      { x: 0.071, size: 0.471, yaw: -27, lean: 9, roll: 11 },
      { x: 0.3145, size: 0.5306, z: 0.2725, yaw: 27, lean: -9, roll: -11 },
      { x: 0.558, size: 0.5902, z: 0.235, yaw: -27, lean: 9, roll: 11 },
      { x: 0.8015, size: 0.6499, z: -0.0699, yaw: 27, lean: -9, roll: -11 },
      { x: 1.045, size: 0.7095, z: -0.2952, yaw: -27, lean: 9, roll: 11 },
      { x: 1.2885, size: 0.7691, z: -0.1847, yaw: 27, lean: -9, roll: -11 },
      { x: 1.532, size: 0.8287, z: 0.1359, yaw: -27, lean: 9, roll: 11 },
      { x: 1.7755, size: 0.8884, z: 0.3019, yaw: 27, lean: -9, roll: -11 },
      { x: 2.019, size: 0.948, z: 0.1245, yaw: -27, lean: 9, roll: 11 },
    ],
    'petal',
  ),
];
export default defineEffect({
  id: 'line_wave/thorn_stitch',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.543,
  phases: phases(['anticipation', 0.25], ['travel', 1.303], ['impact', 1.595], ['dissipation', 2.543]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
