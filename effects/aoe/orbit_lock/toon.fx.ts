// A triad of orbital paths traps the target, contracts, then launches three counter-rotating groups of fragments.
import { cel, implode, glint, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'pinch',
    phase: 'anticipation',
    anchor: 'target',
    lifetime: 0.57,
    size: 3.02,
    color: solid('#a676ff'),
    sizeOverLifetime: implode,
    render: flat('ring_hard'),
  }),
  cel({
    id: 'ellipses',
    phase: 'impact',
    map: 'astro_orbits',
    frames: 24,
    lifetime: 1.48,
    size: 2.96,
    sizeOverLifetime: [
      [0, 0.22],
      [0.18, 1.02],
      [0.65, 0.96],
      [0.82, 0.76],
      [1, 0.06],
    ],
    velocity: [0, 0.78, 0],
    order: 2,
  }),
  part({
    id: 'pulse',
    phase: 'impact',
    lifetime: 1.26,
    rate: 13,
    size: 0.39,
    shape: sphere(0.24),
    speed: 0.23,
    color: ink('#6d51ca'),
    sizeOverLifetime: glint,
    render: paint('star'),
  }),
  ...ring(3, (a, i) =>
    at(
      radial(a, 0.45, 0.91),
      part({
        id: 'shards_' + i,
        phase: 'dissipation',
        lifetime: 0.51,
        count: 10,
        shape: sphere(0.17),
        velocity: radial(a + 1.15, 2.19, 0.15),
        speed: [0.53, 1.03],
        noise: drift(0.21),
        size: [0.088, 0.2],
        sizeOverLifetime: implode,
        color: ink(['#ffb239', '#55e4ec', '#f867b7'][i]!),
        render: paint('star', 2),
      }),
    ),
  ),
  flash('snap', 'dissipation', 0.99, 0.36, '#edddff'),
];
export default defineEffect({
  id: 'aoe/orbit_lock',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 68,
  duration: 2.14,
  phases: phases(['anticipation', 0.44], ['impact', 0.83], ['hold', 1.56], ['dissipation', 2.14]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
