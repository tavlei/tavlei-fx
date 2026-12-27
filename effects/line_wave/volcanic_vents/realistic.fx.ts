// A volcanic chimney with fractured flanks and a bright lava dome.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'magma',
    1.054,
    1.078,
    '#d13e16',
    '#ffe055',
    [
      { x: 0.071, size: 0.487, z: 0.312, yaw: 0, lean: 16 },
      { x: 0.4606, size: 0.6106, z: -0.312, yaw: 11, lean: -16 },
      { x: 0.8502, size: 0.7342, z: 0.312, yaw: 22, lean: 16 },
      { x: 1.2398, size: 0.8578, z: -0.312, yaw: 33, lean: -16 },
      { x: 1.6294, size: 0.9814, z: 0.312, yaw: 44, lean: 16 },
      { x: 2.019, size: 1.105, z: -0.312, yaw: 55, lean: -16 },
    ],
    'heat',
  ),
];
export default defineEffect({
  id: 'line_wave/volcanic_vents',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.651,
  phases: phases(['anticipation', 0.25], ['travel', 1.304], ['impact', 1.596], ['dissipation', 2.651]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
