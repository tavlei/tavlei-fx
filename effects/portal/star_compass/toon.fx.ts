// A navigator’s gate opens on a whirling compass with stars passing through its dark central plane.
import { cel, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, at, stable, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'mouth',
    phase: 'loop',
    lifetime: 3.24,
    size: 1.86,
    color: solid('#1f183f'),
    render: paint('disc', -2),
  }),
  cel({ id: 'compass', phase: 'loop', map: 'astro_compass', frames: 24, size: 2.63, lifetime: 3.24, order: 1 }),
  ...ring(8, (a, i) =>
    at(
      radial(a, 0.74, stable(0.74 * Math.sin(a))),
      part({
        id: 'drift_' + i,
        phase: 'loop',
        count: 3,
        shape: sphere(0.14),
        size: [0.055, 0.14],
        lifetime: 1.35,
        velocity: [stable(-0.54 * Math.cos(a)), stable(-0.54 * Math.sin(a)), 0.46],
        sizeOverLifetime: glint,
        color: ink(i % 2 ? '#6af4ee' : '#fdd879'),
        render: paint('star', 2),
      }),
      i * 0.376,
    ),
  ),
  part({
    id: 'rim',
    phase: 'loop',
    lifetime: 3.24,
    size: 2.34,
    sizeOverLifetime: [
      [0, 1],
      [0.43, 1.08],
      [0.8, 1.03],
      [1, 1],
    ],
    color: solid('#6c5cde', 0.72),
    render: paint('ring_hard', -1),
  }),
];
export default defineEffect({
  id: 'portal/star_compass',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 68,
  duration: 3.24,
  phases: phases(['loop', 3.24]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
