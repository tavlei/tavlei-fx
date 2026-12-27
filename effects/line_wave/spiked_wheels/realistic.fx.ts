// A rising spiked wheel with a hollow hub and radial bolts.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'wheel',
    1.063,
    0.976,
    '#383d97',
    '#80f9ff',
    [
      { x: 0.071, size: 0.584, z: 0.298, yaw: -40, roll: -6 },
      { x: 0.4606, size: 0.6628, z: -0.298, yaw: -18, lean: 12, roll: -6 },
      { x: 0.8502, size: 0.7416, z: 0.298, yaw: -40, lean: 24, roll: -6 },
      { x: 1.2398, size: 0.8204, z: -0.298, yaw: -18, lean: 36, roll: -6 },
      { x: 1.6294, size: 0.8992, z: 0.298, yaw: -40, lean: 48, roll: -6 },
      { x: 2.019, size: 0.978, z: -0.298, yaw: -18, lean: 60, roll: -6 },
    ],
    'bolt',
  ),
];
export default defineEffect({
  id: 'line_wave/spiked_wheels',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.558,
  phases: phases(['anticipation', 0.25], ['travel', 1.313], ['impact', 1.605], ['dissipation', 2.558]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
