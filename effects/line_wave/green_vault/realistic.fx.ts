// A pair of emerald trunks with clustered leaves meeting in a short arch.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'arbor',
    1.27,
    1.323,
    '#187647',
    '#a9ea7a',
    [
      { x: 0.071, size: 0.504, z: 0.191, yaw: -23, lean: 9 },
      { x: 0.558, size: 0.6375, z: 0.0602, yaw: -23, lean: -9 },
      { x: 1.045, size: 0.771, z: -0.153, yaw: -23, lean: 9 },
      { x: 1.532, size: 0.9045, z: -0.1567, yaw: -23, lean: -9 },
      { x: 2.019, size: 1.038, z: 0.0542, yaw: -23, lean: 9 },
    ],
    'petal',
  ),
];
export default defineEffect({
  id: 'line_wave/green_vault',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 3.112,
  phases: phases(['anticipation', 0.25], ['travel', 1.52], ['impact', 1.812], ['dissipation', 3.112]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
