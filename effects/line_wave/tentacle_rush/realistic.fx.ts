// A curling hooked tentacle with a line of white suction cups.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'squid',
    0.981,
    0.826,
    '#391576',
    '#f69aff',
    [
      { x: 0.071, size: 0.417, z: 0.453, yaw: 0, lean: 13 },
      { x: 0.3493, size: 0.5053, z: -0.453, yaw: 14, lean: -13, roll: -3 },
      { x: 0.6276, size: 0.5936, z: 0.453, yaw: 28, lean: 13, roll: -6 },
      { x: 0.9059, size: 0.6819, z: -0.453, yaw: 42, lean: -13, roll: -9 },
      { x: 1.1841, size: 0.7701, z: 0.453, yaw: 56, lean: 13, roll: -12 },
      { x: 1.4624, size: 0.8584, z: -0.453, yaw: 70, lean: -13, roll: -15 },
      { x: 1.7407, size: 0.9467, z: 0.453, yaw: 84, lean: 13, roll: -18 },
      { x: 2.019, size: 1.035, z: -0.453, yaw: 98, lean: -13, roll: -21 },
    ],
    'foam',
  ),
];
export default defineEffect({
  id: 'line_wave/tentacle_rush',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.326,
  phases: phases(['anticipation', 0.25], ['travel', 1.231], ['impact', 1.523], ['dissipation', 2.326]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
  rigView: 'elevated',
});
