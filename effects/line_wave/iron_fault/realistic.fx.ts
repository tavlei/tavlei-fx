// An industrial die breaks from a serrated track with a bright orange edge.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'press',
    0.922,
    0.86,
    '#7f413e',
    '#ffc362',
    [
      { x: 0.071, size: 0.96, z: 0.061, yaw: -21, roll: 12 },
      { x: 0.3957, size: 0.7986, z: -0.061, yaw: -21, roll: -12 },
      { x: 0.7203, size: 0.5614, z: 0.061, yaw: -21, roll: 12 },
      { x: 1.045, size: 0.6111, z: -0.061, yaw: -21, roll: -12 },
      { x: 1.3697, size: 0.8718, z: 0.061, yaw: -21, roll: 12 },
      { x: 1.6943, size: 0.9447, z: -0.061, yaw: -21, roll: -12 },
      { x: 2.019, size: 0.7183, z: 0.061, yaw: -21, roll: 12 },
    ],
    'bolt',
  ),
];
export default defineEffect({
  id: 'line_wave/iron_fault',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.301,
  phases: phases(['anticipation', 0.25], ['travel', 1.172], ['impact', 1.464], ['dissipation', 2.301]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
