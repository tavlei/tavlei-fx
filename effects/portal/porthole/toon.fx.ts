// A porthole of moving water frames an underwater scene with waving coral, small fish and bubbles caught along the rim.
import { cel, bloom, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'glass',
    phase: 'loop',
    size: 2.225,
    lifetime: 3.39,
    color: solid('#15498a'),
    render: paint('disc', -4),
  }),
  cel({
    id: 'edge',
    phase: 'loop',
    map: 'tide_lace',
    frames: 24,
    lifetime: 3.39,
    size: 2.982,
    cycles: 2,
    order: 2,
  }),
  ...[-1, 1].flatMap((s) => [
    ...at(
      [s * 0.591, -0.524, 0],
      cel({
        id: 'coral_' + (s + 1),
        phase: 'loop',
        map: 'tide_coral',
        frames: 24,
        size: s === 1 ? 1.067 : 0.764,
        lifetime: 3.39,
        order: -2,
      }),
    ),
    ...at(
      [s * 0.817, s * 0.207, 0],
      cel({
        id: 'fish_' + (s + 1),
        phase: 'loop',
        map: 'tide_koi',
        frames: 24,
        lifetime: 3.39,
        cycles: 4,
        rotation: s === 1 ? 180 : 0,
        size: s === 1 ? 0.716 : 0.523,
        velocity: [-s * 0.477, 0.04, 0],
        sizeOverLifetime: [
          [0, 0.04],
          [0.134, 1],
          [0.846, 0.956],
          [1, 0.06],
        ],
        order: 0,
      }),
    ),
  ]),
  ...ring(8, (a, i) =>
    at(
      [stable(1.154 * Math.cos(a)), stable(1.154 * Math.sin(a)), 0],
      part({
        id: 'bolt_' + i,
        phase: 'loop',
        lifetime: 3.39,
        size: 0.12,
        color: solid('#ffba67'),
        render: paint('disc', 3),
      }),
    ),
  ),
  part({
    id: 'oxygen',
    phase: 'loop',
    count: 0,
    rate: 9.72,
    shape: sphere(0.58),
    size: [0.059, 0.146],
    velocity: [0, 0.522, 0],
    lifetime: 1.137,
    sizeOverLifetime: bloom,
    color: ink('#36deed'),
    render: paint('ring_hard', 1),
  }),
];
export default defineEffect({
  id: 'portal/porthole',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 72,
  duration: 3.39,
  phases: phases(['loop', 3.39]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
