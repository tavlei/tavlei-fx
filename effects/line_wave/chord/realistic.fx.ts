// A row of three brass organ pipes capped in blue steel.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'carillon',
    1.212,
    1.108,
    '#bf6e33',
    '#f8ecba',
    [
      { x: 0.071, size: 0.414, yaw: -18, lean: 8 },
      { x: 0.3957, size: 0.5078, z: 0.1458, yaw: 18, lean: -8 },
      { x: 0.7203, size: 0.6017, z: 0.0686, yaw: -18, lean: 8 },
      { x: 1.045, size: 0.6955, z: -0.1135, yaw: 18, lean: -8 },
      { x: 1.3697, size: 0.7893, z: -0.122, yaw: -18, lean: 8 },
      { x: 1.6943, size: 0.8832, z: 0.0561, yaw: 18, lean: -8 },
      { x: 2.019, size: 0.977, z: 0.1484, yaw: -18, lean: 8 },
    ],
    'star',
  ),
];
export default defineEffect({
  id: 'line_wave/chord',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.839,
  phases: phases(['anticipation', 0.25], ['travel', 1.462], ['impact', 1.754], ['dissipation', 2.839]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
  rigView: 'elevated',
});
