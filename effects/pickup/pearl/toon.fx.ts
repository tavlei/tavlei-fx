// A loose pearl glows in its shell. Collecting it sends a spiral of glints upward and a starfish skipping across the surface.
import { cel, pop, bloom, glint, ink } from '../../../spec/src/cels';
import { foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'gem',
    phase: 'loop',
    map: 'tide_pearl',
    frames: 1,
    size: 0.913,
    lifetime: 3.07,
    sizeOverLifetime: [
      [0, 0.934],
      [0.217, 1.067],
      [0.59, 0.91],
      [0.763, 1.071],
      [1, 0.934],
    ],
    order: 1,
  }),
  ...at(
    [0, -0.57, 0],
    cel({ id: 'shell', phase: 'loop', map: 'tide_shell', size: 1.531, lifetime: 3.07, order: -1 }),
  ),
  ...at(
    [0.308, 0.272, 0.146],
    part({
      id: 'glint',
      phase: 'loop',
      size: 0.366,
      lifetime: 3.07,
      color: solid('#fff2a9'),
      sizeOverLifetime: [
        [0, 0.42],
        [0.11, 1.046],
        [0.28, 0.189],
        [0.753, 0.36],
        [0.82, 1.172],
        [1, 0.42],
      ],
      render: paint('star', 2),
    }),
  ),
  ...ring(9, (a, i) =>
    at(
      radial(a, 0.37 + i * 0.041, -0.269 + i * 0.091),
      part({
        id: 'spark_' + i,
        phase: 'proc',
        anchor: 'source',
        size: 0.228,
        lifetime: 0.591,
        velocity: [0, 0.91, 0],
        color: ink('#ffcf58'),
        sizeOverLifetime: bloom,
        render: paint('star', 3),
      }),
      i * 0.031,
    ),
  ),
  cel({
    id: 'prize',
    phase: 'proc',
    anchor: 'source',
    map: 'tide_starfish',
    frames: 24,
    size: 0.594,
    cycles: 2,
    lifetime: 0.79,
    velocity: [1.282, 1.19, 0],
    gravity: 2.91,
    sizeOverLifetime: pop,
    order: 3,
  }),
  foamRing({ id: 'pop', phase: 'proc', anchor: 'source', lifetime: 0.691, size: 1.95 }),
];
export default defineEffect({
  id: 'pickup/pearl',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point', 'unit'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 72,
  duration: 3.07,
  phases: phases(['loop', 3.07], ['proc', 0.921]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
