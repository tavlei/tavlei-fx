// Two masonry courses with projecting crenellations and a polished guard rail.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'wall',
    1.183,
    1.094,
    '#6e4d38',
    '#f3d6ad',
    [
      { x: 0.071, size: 0.613, z: 0.132, yaw: -27, hold: 1.418 },
      { x: 0.4606, size: 0.6608, z: -0.132, yaw: -27, hold: 1.3486 },
      { x: 0.8502, size: 0.7086, z: 0.132, yaw: -27, hold: 1.2792 },
      { x: 1.2398, size: 0.7564, z: -0.132, yaw: -27, hold: 1.2098 },
      { x: 1.6294, size: 0.8042, z: 0.132, yaw: -27, hold: 1.1404 },
      { x: 2.019, size: 0.852, z: -0.132, yaw: -27, hold: 1.071 },
    ],
    'stone',
  ),
];
export default defineEffect({
  id: 'line_wave/rise_rampart',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.796,
  phases: phases(['anticipation', 0.25], ['travel', 1.433], ['impact', 1.725], ['dissipation', 2.796]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
