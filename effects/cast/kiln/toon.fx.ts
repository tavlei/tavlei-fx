// Flecks of black coal rush into a hot point at palm height and ignite in a sharp upright tongue of yellow flame.
import { cel, bands, pop, glint } from '../../../spec/src/cels';
import { blast, jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...ring(12, (a, i) =>
    at(
      radial(a, 1.191, 0.068 + (i % 4) * 0.174),
      cel({
        id: 'coal_' + i,
        phase: 'anticipation',
        map: 'forge_rock',
        frames: 24,
        size: 0.346 + (i % 3) * 0.037,
        lifetime: 0.675,
        velocity: radial(a, -1.789, 0.72 - (i % 4) * 0.212),
        sizeOverLifetime: pop,
      }),
      i * 0.01,
    ),
  ),
  ...at(
    [0, 0.51, 0],
    part({
      id: 'coal_heart',
      phase: 'anticipation',
      lifetime: 0.83,
      size: 0.56,
      color: bands([0, '#ba3042'], [0.64, '#ff7626'], [0.79, '#ffef93']),
      sizeOverLifetime: [
        [0, 0.071],
        [0.58, 0.334],
        [0.941, 1],
        [1, 0.67],
      ],
      render: paint('star', 2),
    }),
  ),
  ...at([0, 0.511, 0], blast({ id: 'glow', phase: 'release', size: 1.36, lifetime: 0.649, anchor: 'source' })),
  ...at(
    [0, 0.672, 0],
    jet({ id: 'pilot', phase: 'release', anchor: 'source', size: 1.87, lifetime: 0.816, cycles: 3, order: 3 }),
  ),
  part({
    id: 'air',
    phase: 'release',
    size: [0.085, 0.214],
    lifetime: [0.427, 0.742],
    velocity: [0, 1.54, 0],
    count: 25,
    shape: sphere(0.247),
    speed: [0.36, 1.13],
    noise: drift(0.23),
    color: bands([0, '#ffe681'], [0.31, '#fb962e'], [0.652, '#e4482b']),
    sizeOverLifetime: glint,
    render: paint('disc', 2),
  }),
];
export default defineEffect({
  id: 'cast/kiln',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 73,
  duration: 1.679,
  phases: phases(['anticipation', 0.789], ['release', 1.083], ['dissipation', 1.679]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
