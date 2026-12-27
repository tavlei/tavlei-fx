// A chess pawn with a pearl neck and a wide scalloped plinth.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'pawn',
    1.412,
    1.417,
    '#594e8b',
    '#f1e7dc',
    [
      { x: 0.071, size: 0.617, z: 0.391, yaw: 0 },
      { x: 0.3957, size: 0.6638, z: -0.391, yaw: 9 },
      { x: 0.7203, size: 0.7107, z: 0.391, yaw: 18 },
      { x: 1.045, size: 0.7575, z: -0.391, yaw: 27 },
      { x: 1.3697, size: 0.8043, z: 0.391, yaw: 36 },
      { x: 1.6943, size: 0.8512, z: -0.391, yaw: 45 },
      { x: 2.019, size: 0.898, z: 0.391, yaw: 54 },
    ],
    'stone',
  ),
];
export default defineEffect({
  id: 'line_wave/pawn_march',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 3.348,
  phases: phases(['anticipation', 0.25], ['travel', 1.662], ['impact', 1.954], ['dissipation', 3.348]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
