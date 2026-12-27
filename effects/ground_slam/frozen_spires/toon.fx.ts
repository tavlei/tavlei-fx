// A hammer blow heaves two jagged rows of deep blue crystal out of the ground and knocks loose the outer tips.
import { cel, pop, bloom, implode, out, white } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, taper, phases, part, at, stable, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'crack',
    phase: 'anticipation',
    anchor: 'target',
    map: 'rime_floe',
    ground: true,
    size: 2.5,
    lifetime: 1.79,
    sizeOverLifetime: bloom,
    order: -2,
  }),
  ...ring(11, (a, i) =>
    at(
      radial(a, 0.957, 0.38),
      part({
        id: 'fang_' + i,
        phase: 'impact',
        rotation3d: [stable(25 * Math.sin(a)), i * 45, stable(-25 * Math.cos(a))],
        size: 1.22 + (i % 4) * 0.317,
        lifetime: 1.159,
        sizeOverLifetime: [
          [0, 0.04],
          [0.183, 1.1],
          [0.26, 1],
          [0.71, 0.94],
          [1, 0.07],
        ],
        color: white,
        render: taper(0.18, 0.001, 1, { file: 'textures/toon/rime_facets.png' }, 0, 6),
      }),
      i * 0.036,
    ),
  ),
  ...ring(6, (a, i) =>
    at(
      radial(a, 0.369, 0.639),
      cel({
        id: 'pinnacle_' + i,
        phase: 'impact',
        map: 'rime_spire',
        frames: 1,
        rotation: stable(-31 * Math.cos(a)),
        size: 1.924 - (i % 3) * 0.217,
        lifetime: 1.07,
        sizeOverLifetime: pop,
        order: 2,
      }),
      i * 0.027,
    ),
  ),
  cel({
    id: 'debris',
    phase: 'impact',
    map: 'rime_chip',
    frames: 1,
    shape: sphere(0.352),
    count: 42,
    speed: [0.63, 1.68],
    velocity: [0, 2.99, 0],
    gravity: 7.66,
    lifetime: [0.61, 1.368],
    collision: bounce,
    size: [0.135, 0.34],
    rotation: [-169, 156],
    sizeOverLifetime: implode,
    order: 3,
  }),
  ...ring(7, (a, i) =>
    at(
      radial(a, 1.06, 0.517),
      cel({
        id: 'last_' + i,
        phase: 'dissipation',
        size: 0.941,
        map: 'rime_powder',
        lifetime: 0.723,
        velocity: radial(a, 0.38, 0.29),
        sizeOverLifetime: out,
        order: 4,
      }),
      i * 0.029,
    ),
  ),
];
export default defineEffect({
  id: 'ground_slam/frozen_spires',
  style: 'toon',
  taxonomy: {
    role: 'ground_slam',
    attach: ['caster', 'area'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 70,
  duration: 1.99,
  phases: phases(['anticipation', 0.29], ['impact', 0.789], ['hold', 1.01], ['dissipation', 1.99]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
