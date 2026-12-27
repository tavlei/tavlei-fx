// Five shells guard a cresting water dome. A strike folds the dome inward, then releases an arc of salt spray.
import { cel } from '../../../spec/src/cels';
import { spray, surf } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, stable, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'dome',
    phase: 'loop',
    size: 1.16,
    lifetime: 2.859,
    color: solid('#ffffff', 0.49),
    sizeOverLifetime: [
      [0, 1],
      [0.31, 1.081],
      [0.627, 0.92],
      [1, 1],
    ],
    render: {
      ...paint({ file: 'textures/toon/tide_veil.png' }),
      mode: 'mesh',
      mesh: { procedural: 'dome', radius: 1, segments: 32 },
      cull: 'back',
    },
  }),
  cel({
    id: 'line',
    phase: 'loop',
    map: 'tide_lace',
    frames: 24,
    lifetime: 2.859,
    size: 2.898,
    ground: true,
    order: 2,
  }),
  ...ring(5, (a, i) =>
    at(
      radial(a, 0.961, 0.068),
      cel({
        id: 'shell_' + i,
        phase: 'loop',
        map: 'tide_shell',
        size: 0.789,
        lifetime: 2.859,
        rotation: stable(-22 * Math.cos(a)),
        order: 2,
      }),
    ),
  ),
  surf({
    id: 'recoil',
    phase: 'proc',
    anchor: 'source',
    radius: 0.756,
    width: 0.494,
    height: 0.862,
    lifetime: 0.813,
  }),
  spray({
    id: 'guard',
    phase: 'proc',
    anchor: 'source',
    radius: 1.061,
    speed: 0.681,
    count: 25,
    lifetime: 0.997,
    height: 0.682,
    size: 0.211,
  }),
];
export default defineEffect({
  id: 'shield/tide_shell',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'caster'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 72,
  duration: 2.859,
  phases: phases(['loop', 2.859], ['proc', 1.085]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
