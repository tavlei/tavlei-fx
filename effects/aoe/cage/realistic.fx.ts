// A perimeter sears itself into the ground before a cylindrical curtain of ribbed plasma rises. The bars break into ascending sparks as the wall dies.
import { cycle16, ringSpray } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  drift,
  fade,
  swell,
  streak,
  flat,
  taper,
  phases,
  part,
  at,
  stroke,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'warn',
    phase: 'telegraph',
    size: 3.33,
    lifetime: 0.83,
    color: swell('#a73712', '#ffb725'),
    render: flat(sprite('pressure_scour')),
  }),
  part({
    id: 'membrane',
    phase: 'impact',
    lifetime: 2.57,
    size: 1,
    sizeOverLifetime: [
      [0, 0.77],
      [0.14, 1],
      [0.64, 1],
      [0.88, 1.04],
      [1, 1.09],
    ],
    textureSheet: cycle16(3),
    color: swell('#ffad35', '#cf320e', 0.83),
    render: taper(1.26, 1.14, 1.79, sprite('pressure_wall'), 0, 64),
  }),
  part({
    id: 'lip',
    phase: 'impact',
    size: 3.04,
    lifetime: 2.43,
    color: fade('#ffc446', '#fb5c21'),
    render: flat(sprite('pressure_lip'), 1, 1.3),
  }),
  ...ring(
    8,
    (a, i) => [
      ...stroke(
        'bar_' + i,
        'impact',
        radial(a, 1.219, 0.044),
        radial(a, 1.104, 1.25 + (i % 3) * 0.136),
        0.146,
        1.98,
        swell('#fff4b4', '#f65d19'),
        { time: 0.026 * i, order: 1, intensity: 1.14, texture: sprite('pressure_pick') },
      ),
      ...at(
        radial(a, 1.157, 0.04),
        part({
          id: 'gas_' + i,
          phase: 'impact',
          lifetime: [0.6, 1.28],
          shape: sphere(0.117),
          velocity: [0, 1.29, 0.033],
          noise: drift(0.196, 2.7),
          count: 9,
          size: [0.014, 0.048],
          color: swell('#ffe09b', '#e77a2c'),
          render: streak(0.063, 2, 1.22),
        }),
        0.11 + ((0.122 * i) % 1.23),
      ),
    ],
    0.031,
  ),
  ...ringSpray('break', 9, 1.24, 2.04, fade('#ffdd8f', '#cd3920'), 0.69),
];
export default defineEffect({
  id: 'aoe/cage',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 3.14,
  phases: phases(['telegraph', 0.46], ['impact', 1.39], ['hold', 2.21], ['dissipation', 3.14]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: {
      membrane: swell('#b1deff', '#5171e0'),
      lip: fade('#e2f6ff', '#5a91de'),
      warn: swell('#7489ff', '#94bbf6'),
      ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['bar_' + i, swell('#d3f7ff', '#6084cf')])),
    },
    ice: {
      membrane: swell('#80cae3', '#62a7c7'),
      lip: fade('#edffff', '#59959c'),
      warn: swell('#6392ba', '#baf4fd'),
      ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['bar_' + i, swell('#bceaf5', '#6990bc')])),
    },
  }),
  emitters,
  rigView: 'side',
  lights: [
    {
      id: 'brand',
      anchor: 'target',
      phase: 'impact',
      color: 'element',
      range: 2.7,
      intensity: [
        [0, 0.94],
        [0.71, 1.52],
        [1, 0.37],
      ],
    },
  ],
});
