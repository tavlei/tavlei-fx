// A row of tall split sails caught on two leaning spars.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'mast',
    1.317,
    1.412,
    '#287390',
    '#84fff3',
    [
      { x: 0.071, size: 0.48, yaw: -19, lean: 7, roll: -9 },
      { x: 0.4606, size: 0.5852, z: 0.2004, yaw: -20.4, lean: -7, roll: -9 },
      { x: 0.8502, size: 0.6904, z: 0.3243, yaw: -21.8, lean: 7, roll: -9 },
      { x: 1.2398, size: 0.7956, z: 0.3243, yaw: -23.2, lean: -7, roll: -9 },
      { x: 1.6294, size: 0.9008, z: 0.2004, yaw: -24.6, lean: 7, roll: -9 },
      { x: 2.019, size: 1.006, yaw: -26, lean: -7, roll: -9 },
    ],
    'foam',
  ),
];
export default defineEffect({
  id: 'line_wave/sail_line',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 3.248,
  phases: phases(['anticipation', 0.25], ['travel', 1.567], ['impact', 1.859], ['dissipation', 3.248]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
