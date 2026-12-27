// Gilded bands and a six-point seal orbit the holder. A hit throws a crown of ward shards outward.
import { cel, bands, implode, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'frame', phase: 'loop', map: 'astro_armillary', frames: 24, lifetime: 3, size: 2.46, order: 1 }),
  part({
    id: 'field',
    phase: 'loop',
    lifetime: 3,
    size: 1.78,
    color: solid('#5544b5', 0.31),
    render: paint('disc', -1),
  }),
  part({
    id: 'corona',
    phase: 'loop',
    lifetime: 3,
    size: 1.96,
    sizeOverLifetime: [
      [0, 1],
      [0.5, 1.14],
      [1, 1],
    ],
    color: solid('#f8a844', 0.53),
    render: paint('ring_hard'),
  }),
  part({
    id: 'flares',
    phase: 'proc',
    anchor: 'source',
    size: [0.09, 0.31],
    lifetime: [0.31, 0.72],
    count: 23,
    shape: sphere(0.72),
    speed: [0.62, 1.57],
    color: bands([0, '#fff1a1'], [0.62, '#d79129']),
    sizeOverLifetime: implode,
    render: paint('star', 2),
  }),
  part({
    id: 'strike',
    phase: 'proc',
    anchor: 'source',
    size: 2.84,
    lifetime: 0.61,
    color: ink('#b79cff'),
    sizeOverLifetime: out,
    render: paint('ring_hard', 1),
  }),
];
export default defineEffect({
  id: 'shield/astrolabe',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'point'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 68,
  duration: 3,
  phases: phases(['loop', 3], ['proc', 0.75]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
