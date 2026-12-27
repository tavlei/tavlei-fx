// A backswept fin with pale tips and two wake ridges.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'fin',
    0.855,
    0.748,
    '#206fc1',
    '#f4ffff',
    [
      { x: 0.071, size: 0.416, yaw: 19, lean: 13, roll: -6 },
      { x: 0.3957, size: 0.521, z: 0.2009, yaw: 16.4545, lean: -13, roll: -6 },
      { x: 0.7203, size: 0.626, z: 0.2009, yaw: 9.5, lean: 13, roll: -6 },
      { x: 1.045, size: 0.731, yaw: 0, lean: -13, roll: -6 },
      { x: 1.3697, size: 0.836, z: -0.2009, yaw: -9.5, lean: 13, roll: -6 },
      { x: 1.6943, size: 0.941, z: -0.2009, yaw: -16.4545, lean: -13, roll: -6 },
      { x: 2.019, size: 1.046, yaw: -19, lean: 13, roll: -6 },
    ],
    'foam',
  ),
];
export default defineEffect({
  id: 'line_wave/shark_run',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.122,
  phases: phases(['anticipation', 0.25], ['travel', 1.105], ['impact', 1.397], ['dissipation', 2.122]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
