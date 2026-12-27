// A beaded way lamp on a crooked bracket.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'lantern',
    1.364,
    1.446,
    '#e34121',
    '#ffe59b',
    [
      { x: 0.071, size: 0.706, z: 0.495, yaw: -23, lean: 4, hold: 1.81 },
      { x: 0.3493, size: 0.7327, z: -0.495, yaw: 23, lean: -4, hold: 1.7397 },
      { x: 0.6276, size: 0.7594, z: 0.495, yaw: -23, lean: 4, hold: 1.6694 },
      { x: 0.9059, size: 0.7861, z: -0.495, yaw: 23, lean: -4, hold: 1.5991 },
      { x: 1.1841, size: 0.8129, z: 0.495, yaw: -23, lean: 4, hold: 1.5289 },
      { x: 1.4624, size: 0.8396, z: -0.495, yaw: 23, lean: -4, hold: 1.4586 },
      { x: 1.7407, size: 0.8663, z: 0.495, yaw: -23, lean: 4, hold: 1.3883 },
      { x: 2.019, size: 0.893, z: -0.495, yaw: 23, lean: -4, hold: 1.318 },
    ],
    'heat',
  ),
];
export default defineEffect({
  id: 'line_wave/lantern_path',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 3.329,
  phases: phases(['anticipation', 0.25], ['travel', 1.614], ['impact', 1.906], ['dissipation', 3.329]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
