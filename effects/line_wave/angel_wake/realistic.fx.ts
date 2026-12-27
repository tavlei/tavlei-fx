// Two ranks of silver wings opening above a broken boulder.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'wings',
    0.891,
    0.963,
    '#418ad3',
    '#ffe78d',
    [
      { x: 0.071, size: 0.45, yaw: -9, lean: 7, roll: -14 },
      { x: 0.4606, size: 0.584, z: 0.1822, yaw: -18.6, lean: -7, roll: -14 },
      { x: 0.8502, size: 0.718, z: 0.2948, yaw: -28.2, lean: 7, roll: -14 },
      { x: 1.2398, size: 0.852, z: 0.2948, yaw: -37.8, lean: -7, roll: -14 },
      { x: 1.6294, size: 0.986, z: 0.1822, yaw: -47.4, lean: 7, roll: -14 },
      { x: 2.019, size: 1.12, yaw: -57, lean: -7, roll: -14 },
    ],
    'star',
  ),
];
export default defineEffect({
  id: 'line_wave/angel_wake',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 2.373,
  phases: phases(['anticipation', 0.25], ['travel', 1.141], ['impact', 1.433], ['dissipation', 2.373]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
