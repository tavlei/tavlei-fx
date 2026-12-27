// A waist-high charge climbs the front of an ion dome. A Fresnel edge forms under the current and the field exhales once.
import { aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  drift,
  gradient,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const face: Emitter['render'] = {
  mode: 'mesh',
  mesh: { procedural: 'dome', radius: 1.05, segments: 48 },
  cull: 'none',
  texture: { file: 'textures/toon/solid.png' },
  blend: 'alpha',
  intensity: 1.14,
  order: 0,
  material: 'glass',
};
const emitters: Emitter[] = [
  part({
    id: 'rise',
    phase: 'anticipation',
    anchor: 'target',
    lifetime: 0.9,
    size: 2.11,
    velocity: [0, 1.38, 0],
    color: swell('#55bbe7', '#c7fbff'),
    render: paint(sprite('optic_sweep'), 2, 1.64),
  }),
  part({
    id: 'quanta',
    phase: 'anticipation',
    anchor: 'target',
    count: 48,
    shape: circle(0.74),
    velocity: [0, 1.28, 0],
    lifetime: [0.56, 1.06],
    noise: drift(0.19),
    size: [0.014, 0.049],
    color: swell('#6594ff', '#c1fcff'),
    render: streak(0.087, 2, 1.42),
  }),
  part({
    id: 'dome',
    phase: 'anticipation',
    anchor: 'target',
    size: 1,
    lifetime: 2.1,
    color: gradient(
      [0, '#417dd4', 0],
      [0.34, '#619be4', 0.62],
      [0.4, '#9bdfff', 0.92],
      [0.54, '#3292d6', 0.81],
      [0.78, '#305d9b', 0.79],
      [1, '#224b88', 0],
    ),
    sizeOverLifetime: [
      [0, 0.63],
      [0.36, 0.99],
      [0.42, 1.046],
      [0.6, 1],
      [1, 1],
    ],
    render: face,
  }),
  part({
    id: 'surge',
    phase: 'impact',
    size: 1,
    lifetime: 0.75,
    color: fade('#d7faff', '#4e8cfe', 0.66),
    sizeOverLifetime: [
      [0, 0.98],
      [1, 1.34],
    ],
    render: { ...face, order: 1 },
  }),
  ...at([0, 1.11, 0], aperture('seal', 'impact', 0, 1.62, 0.44, fade('#ffffff', '#6ab2ff'))),
  part({
    id: 'skirt',
    phase: 'hold',
    size: 2.71,
    lifetime: 0.87,
    color: swell('#80cfff', '#2971cb', 0.52),
    render: flat('soft_circle', -2),
  }),
];
export default defineEffect({
  id: 'shield/recharge',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 75,
  duration: 2.18,
  phases: phases(['anticipation', 0.77], ['impact', 1.04], ['hold', 1.58], ['dissipation', 2.18]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  materials: {
    glass: {
      nodes: [
        { node: 'fresnel', power: 2.16, bias: 0.243 },
        { node: 'soft', distance: 0.1 },
      ],
    },
  },
  lights: [
    {
      id: 'surge',
      anchor: 'target',
      phase: 'impact',
      color: '#82cfff',
      range: 2.45,
      intensity: [
        [0, 1.8],
        [1, 0.22],
      ],
    },
  ],
});
