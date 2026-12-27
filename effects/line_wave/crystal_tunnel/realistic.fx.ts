// Two irregular icicles leaning inward beneath three suspended crystals.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'ice_arch',
    1.14,
    1.147,
    '#3793eb',
    '#d4ffff',
    [
      { x: 0.071, size: 0.964, z: 0.115, yaw: -18 },
      { x: 0.4606, size: 0.7271, z: -0.115, yaw: -20.4 },
      { x: 0.8502, size: 0.5807, z: 0.115, yaw: -22.8 },
      { x: 1.2398, size: 0.5807, z: -0.115, yaw: -25.2 },
      { x: 1.6294, size: 0.7271, z: 0.115, yaw: -27.6 },
      { x: 2.019, size: 0.964, z: -0.115, yaw: -30 },
    ],
    'bolt',
  ),
];
export default defineEffect({
  id: 'line_wave/crystal_tunnel',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.806,
  phases: phases(['anticipation', 0.25], ['travel', 1.39], ['impact', 1.682], ['dissipation', 2.806]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
