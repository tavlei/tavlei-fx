// Tiny caps pop around a fairy ring in sequence before a giant mushroom vents a cloud of luminous spores.
import { cel, bands, pop, bloom, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'moss',
    phase: 'anticipation',
    anchor: 'target',
    size: 3.08,
    lifetime: 2.08,
    color: bands([0, '#166653', 0.72], [0.36, '#2a8463', 0.56], [0.82, '#19554a', 0.31]),
    sizeOverLifetime: bloom,
    render: flat('disc', -3),
  }),
  ...ring(9, (a, i) =>
    at(
      radial(a, 1.08, 0.175),
      cel({
        id: 'toadstool_' + i,
        phase: 'anticipation',
        anchor: 'target',
        map: 'grove_cap',
        size: 0.49 + (i % 3) * 0.09,
        lifetime: 1.65 - i * 0.024,
        sizeOverLifetime: pop,
        rotation: ((i % 3) - 1) * 14,
        order: 1,
      }),
      i * 0.051,
    ),
  ),
  ...at(
    [0, 0.44, 0],
    cel({
      id: 'king',
      phase: 'impact',
      map: 'grove_cap',
      size: 1.37,
      lifetime: 1.44,
      sizeOverLifetime: pop,
      order: 3,
    }),
  ),
  part({
    id: 'puff',
    phase: 'impact',
    time: 0.15,
    size: 2.18,
    lifetime: 0.66,
    color: ink('#fadd6b'),
    sizeOverLifetime: out,
    velocity: [0, 1.21, 0],
    render: flat('ring_hard', 0),
  }),
  ...at(
    [0, 0.86, 0],
    part({
      id: 'spores',
      phase: 'impact',
      count: 42,
      size: [0.08, 0.18],
      shape: sphere(0.25),
      lifetime: [0.88, 1.39],
      speed: [0.38, 1.01],
      noise: drift(0.24),
      velocity: [0, 0.7, 0],
      gravity: 0.37,
      color: bands([0, '#fff4ae'], [0.4, '#ffbc42'], [0.8, '#ff6d66']),
      sizeOverLifetime: glint,
      render: paint('disc', 4),
    }),
    0.23,
  ),
];
export default defineEffect({
  id: 'aoe/mushroom_circle',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 69,
  duration: 2.21,
  phases: phases(['anticipation', 0.55], ['impact', 1.01], ['linger', 1.63], ['dissipation', 2.21]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
