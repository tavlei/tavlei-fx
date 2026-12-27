// A blue road light and two stacked chevrons above an iron pad.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'signal',
    0.858,
    0.693,
    '#115db5',
    '#86fffc',
    [
      { x: 0.071, size: 0.504, z: 0.11, yaw: -20 },
      { x: 0.4606, size: 0.5824, z: -0.0032, yaw: -20, roll: -6.2 },
      { x: 0.8502, size: 0.6608, z: -0.1098, yaw: -20, roll: -12.4 },
      { x: 1.2398, size: 0.7392, z: 0.0096, yaw: -20, roll: -18.6 },
      { x: 1.6294, size: 0.8176, z: 0.1093, yaw: -20, roll: -24.8 },
      { x: 2.019, size: 0.896, z: -0.016, yaw: -20, roll: -31 },
    ],
    'bolt',
  ),
];
export default defineEffect({
  id: 'line_wave/boost_strip',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.07,
  phases: phases(['anticipation', 0.25], ['travel', 1.108], ['impact', 1.4], ['dissipation', 2.07]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
