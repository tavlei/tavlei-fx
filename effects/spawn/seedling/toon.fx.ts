// An acorn lands, cracks along the seam and grows its first leaves as clods of soil and new shoots jump outward.
import { cel, bands, bloom, implode, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  bounce,
  drift,
  solid,
  paint,
  phases,
  part,
  at,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 2.21, 0],
    cel({
      id: 'drop',
      phase: 'anticipation',
      anchor: 'target',
      map: 'grove_nut',
      frames: 1,
      size: 1.02,
      lifetime: 0.42,
      velocity: [0, -2.21, 0],
      gravity: 8.8,
    }),
  ),
  ...at(
    [0, 0.49, 0],
    cel({
      id: 'awaken',
      phase: 'impact',
      map: 'grove_husk',
      size: 2.01,
      lifetime: 1.59,
      sizeOverLifetime: [
        [0, 0.51],
        [0.34, 0.98],
        [0.73, 1.08],
        [1, 0.09],
      ],
      order: 3,
    }),
  ),
  ...ring(7, (a, i) =>
    at(
      radial(a, 0.85, 0.125),
      cel({
        id: 'fern_' + i,
        phase: 'impact',
        map: 'grove_frond',
        size: 0.63 + (i % 3) * 0.13,
        lifetime: 1.28,
        rotation: stable(Math.cos(a) * -25),
        sizeOverLifetime: bloom,
        order: 1,
      }),
      i * 0.061,
    ),
  ),
  part({
    id: 'soil',
    phase: 'impact',
    size: [0.077, 0.225],
    count: 33,
    lifetime: [0.51, 0.94],
    shape: sphere(0.16),
    speed: [0.41, 1.58],
    velocity: [0, 2.28, 0],
    gravity: 6.25,
    collision: bounce,
    color: bands([0, '#ba7653'], [0.44, '#7d453b']),
    sizeOverLifetime: implode,
    render: paint('disc', 2),
  }),
  part({
    id: 'dew',
    phase: 'linger',
    rate: 13,
    lifetime: 0.77,
    shape: circle(0.6),
    size: [0.11, 0.28],
    velocity: [0, 1.44, 0],
    noise: drift(0.31),
    sizeOverLifetime: glint,
    color: solid('#ffde55'),
    render: paint('star', 4),
  }),
];
export default defineEffect({
  id: 'spawn/seedling',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 69,
  duration: 2.22,
  phases: phases(['anticipation', 0.46], ['impact', 0.99], ['linger', 1.72], ['dissipation', 2.22]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
