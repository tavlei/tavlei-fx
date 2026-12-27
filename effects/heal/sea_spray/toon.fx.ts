// A foamy cup fills at the feet. Starfish rise along the outer wall and a chain of restorative crosses lifts through its centre.
import { cel, bloom, ink } from '../../../spec/src/cels';
import { spray, surf, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { flat, phases, at, stroke, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  surf({ id: 'vessel', phase: 'impact', radius: 0.613, width: 0.472, height: 1.06, lifetime: 1.48 }),
  foamRing({ id: 'rinse', phase: 'impact', size: 2.971, lifetime: 1.73 }),
  spray({
    id: 'mist',
    phase: 'impact',
    height: 1.091,
    radius: 0.647,
    speed: 0.598,
    count: 27,
    lifetime: 1.259,
    size: 0.226,
  }),
  ...ring(5, (a, i) =>
    at(
      radial(a, 0.856, 0.177),
      cel({
        id: 'star_' + i,
        phase: 'linger',
        map: 'tide_starfish',
        frames: 24,
        size: 0.4,
        cycles: 2,
        lifetime: 1.121,
        velocity: radial(a, 0.263, 1.194),
        sizeOverLifetime: bloom,
        order: 2,
      }),
      0.067 * i,
    ),
  ),
  ...Array.from({ length: 5 }, (_, i) =>
    [0, 1].flatMap((axis) => {
      const h = axis ? 0.177 : 0,
        v = axis ? 0 : 0.177,
        y = 0.591 + i * 0.302;
      return stroke(
        'heal_' + i + '_' + axis,
        'linger',
        [-h, y - v, 0.05],
        [h, y + v, 0.05],
        0.112,
        0.807,
        ink('#6affc2'),
        { texture: 'disc', order: 3, time: i * 0.145 },
      );
    }),
  ).flat(),
];
export default defineEffect({
  id: 'heal/sea_spray',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 72,
  duration: 1.939,
  phases: phases(['impact', 0.42], ['linger', 1.118], ['dissipation', 1.939]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
