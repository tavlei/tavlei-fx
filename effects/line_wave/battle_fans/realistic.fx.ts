// An ivory war fan with alternating copper leaves and a central rivet.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'fan',
    0.978,
    0.857,
    '#f37443',
    '#fff0b8',
    [
      { x: 0.071, size: 0.46, yaw: -21, lean: -7, roll: 9 },
      { x: 0.558, size: 0.59, z: -0.0425, yaw: 21, lean: 7, roll: -9 },
      { x: 1.045, size: 0.72, z: 0.085, yaw: -21, lean: -7, roll: 9 },
      { x: 1.532, size: 0.85, z: -0.1275, yaw: 21, lean: 7, roll: -9 },
      { x: 2.019, size: 0.98, z: 0.17, yaw: -21, lean: -7, roll: 9 },
    ],
    'petal',
  ),
];
export default defineEffect({
  id: 'line_wave/battle_fans',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.354,
  phases: phases(['anticipation', 0.25], ['travel', 1.228], ['impact', 1.52], ['dissipation', 2.354]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
