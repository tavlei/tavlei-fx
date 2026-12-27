// Three violet cuts score the air in close succession. Jagged afterimages drop black feathers from the centre of each cut.
import { cel, implode, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, phases, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 0, 1].flatMap((s) => [
    ...at(
      [s * 0.376, 0.742, 0.018],
      cel({
        id: 'edge_' + (s + 1),
        phase: 'impact',
        map: 'dusk_scythe',
        frames: 1,
        rotation: -46 + s * 7,
        size: 1.667,
        lifetime: 0.579,
        velocity: [0.55, -0.667, 0],
        order: 2,
        sizeOverLifetime: [
          [0, 0.047],
          [0.103, 1.027],
          [0.531, 0.943],
          [1, 0.017],
        ],
      }),
      (s + 1) * 0.061,
    ),
    ...stroke(
      'tear_' + (s + 1),
      'impact',
      [s * 0.361 - 0.506, 1.516, 0],
      [s * 0.423 + 0.513, 0.077, 0],
      0.098,
      0.37,
      ink('#ef509a'),
      { texture: 'disc', order: 1, time: (s + 1) * 0.066 },
    ),
    ...at(
      [s * 0.391, 0.691, 0],
      cel({
        id: 'fall_' + (s + 1),
        phase: 'dissipation',
        map: 'dusk_thorn',
        frames: 1,
        size: [0.175, 0.407],
        shape: sphere(0.326),
        count: 6,
        speed: 0.561,
        rotation: [-150, 158],
        gravity: 2.89,
        lifetime: 0.522,
        sizeOverLifetime: implode,
        order: 0,
      }),
    ),
  ]),
];
export default defineEffect({
  id: 'slash/talon_rake',
  style: 'toon',
  taxonomy: {
    role: 'slash',
    attach: ['weapon', 'caster'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 74,
  duration: 1.087,
  phases: phases(['anticipation', 0.124], ['impact', 0.448], ['dissipation', 1.087]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
