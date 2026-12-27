// A painted sun eye on a square salt pillar flanked by two horn tips.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'totem',
    1.183,
    1.149,
    '#99284e',
    '#ffac63',
    [
      { x: 0.071, size: 0.66, z: 0.322, yaw: -37, lean: 7 },
      { x: 0.558, size: 0.7428, z: -0.322, yaw: 37, lean: -7 },
      { x: 1.045, size: 0.8255, z: 0.322, yaw: -37, lean: 7 },
      { x: 1.532, size: 0.9083, z: -0.322, yaw: 37, lean: -7 },
      { x: 2.019, size: 0.991, z: 0.322, yaw: -37, lean: 7 },
    ],
    'stone',
  ),
];
export default defineEffect({
  id: 'line_wave/desert_eyes',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.851,
  phases: phases(['anticipation', 0.25], ['travel', 1.433], ['impact', 1.725], ['dissipation', 2.851]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
