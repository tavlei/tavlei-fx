// Three gilded spearheads staggered across a low crossbar.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'fence',
    0.687,
    0.879,
    '#c59042',
    '#faf2b4',
    [
      { x: 0.071, size: 0.643, z: 0.074, yaw: -9, lean: 3, roll: -13 },
      { x: 0.3957, size: 0.6893, z: -0.074, yaw: -33, lean: -3, roll: -14 },
      { x: 0.7203, size: 0.7357, z: 0.074, yaw: -9, lean: 3, roll: -15 },
      { x: 1.045, size: 0.782, z: -0.074, yaw: -33, lean: -3, roll: -16 },
      { x: 1.3697, size: 0.8283, z: 0.074, yaw: -9, lean: 3, roll: -17 },
      { x: 1.6943, size: 0.8747, z: -0.074, yaw: -33, lean: -3, roll: -18 },
      { x: 2.019, size: 0.921, z: 0.074, yaw: -9, lean: 3, roll: -19 },
    ],
    'bolt',
  ),
];
export default defineEffect({
  id: 'line_wave/spear_bed',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.085,
  phases: phases(['anticipation', 0.25], ['travel', 0.937], ['impact', 1.229], ['dissipation', 2.085]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
