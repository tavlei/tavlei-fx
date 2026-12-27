// Dark hands poke through a slowly turning sigil in staggered waves. Magenta sparks mark each closing grip.
import { cel, bloom, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'pit',
    phase: 'loop',
    lifetime: 3.61,
    size: 3.09,
    color: solid('#281a47'),
    render: flat('disc', -3),
  }),
  cel({
    id: 'mark',
    phase: 'loop',
    map: 'dusk_glyph',
    frames: 24,
    ground: true,
    size: 3.285,
    lifetime: 3.61,
    order: -1,
  }),
  ...ring(10, (a, i) =>
    at(
      radial(a, i % 2 ? 0.612 : 1.094, 0.214),
      cel({
        id: 'hand_' + i,
        phase: 'loop',
        map: 'dusk_grasp',
        rotation: stable(Math.cos(a) * 16),
        size: 1.231 + (i % 3) * 0.199,
        lifetime: 2.021,
        velocity: [0, 0.153, 0],
        sizeOverLifetime: bloom,
        order: (i % 2) + 1,
      }),
      i * 0.351,
    ),
  ),
  ...ring(10, (a, i) =>
    at(
      radial(a, i % 2 ? 0.612 : 1.094, 0.789),
      part({
        id: 'fingers_' + i,
        phase: 'loop',
        count: 7,
        shape: sphere(0.117),
        speed: 0.382,
        lifetime: 0.674,
        size: 0.111,
        velocity: [0, 0.33, 0],
        color: ink('#ff539b'),
        sizeOverLifetime: glint,
        render: paint('star', 3),
      }),
      (i * 0.351 + 1.126) % 3.61,
    ),
  ),
];
export default defineEffect({
  id: 'zone/grasping_hands',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 74,
  duration: 3.61,
  phases: phases(['loop', 3.61]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
