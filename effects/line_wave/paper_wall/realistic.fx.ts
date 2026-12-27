// A folded parchment rising from a book spine with illuminated lettering.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'pages',
    1.193,
    0.93,
    '#e37541',
    '#fff4c2',
    [
      { x: 0.071, size: 0.927, yaw: 14, lean: 5, roll: 13 },
      { x: 0.3145, size: 0.7839, z: 0.1588, yaw: 10.8029, lean: -5, roll: -13 },
      { x: 0.558, size: 0.6205, z: 0.2934, yaw: 1.6985, lean: 5, roll: 13 },
      { x: 0.8015, size: 0.7405, z: 0.3834, yaw: -11.9273, lean: -5, roll: -13 },
      { x: 1.045, size: 0.9209, z: 0.415, yaw: -28, lean: 5, roll: 13 },
      { x: 1.2885, size: 0.8264, z: 0.3834, yaw: -44.0727, lean: -5, roll: -13 },
      { x: 1.532, size: 0.6327, z: 0.2934, yaw: -57.6985, lean: 5, roll: 13 },
      { x: 1.7755, size: 0.6998, z: 0.1588, yaw: -66.8029, lean: -5, roll: -13 },
      { x: 2.019, size: 0.903, yaw: -70, lean: 5, roll: 13 },
    ],
    'star',
  ),
];
export default defineEffect({
  id: 'line_wave/paper_wall',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.642,
  phases: phases(['anticipation', 0.25], ['travel', 1.443], ['impact', 1.735], ['dissipation', 2.642]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
