// A stone doorway with a floating cut gem at the keystone.
import { march } from '../../../spec/src/procession';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...march(
    'rune_gate',
    1.212,
    1.452,
    '#5921be',
    '#ffaefd',
    [
      { x: 0.071, size: 0.511, yaw: -11 },
      { x: 0.558, size: 0.6618, z: 0.0738, yaw: -13 },
      { x: 1.045, size: 0.8125, z: 0.0104, yaw: -15 },
      { x: 1.532, size: 0.9632, z: -0.0723, yaw: -17 },
      { x: 2.019, size: 1.114, z: -0.0207, yaw: -19 },
    ],
    'star',
  ),
];
export default defineEffect({
  id: 'line_wave/rune_arcade',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 106,
  duration: 3.183,
  phases: phases(['anticipation', 0.25], ['travel', 1.462], ['impact', 1.754], ['dissipation', 3.183]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
