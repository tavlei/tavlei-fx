// A descending mass opens an incandescent fault. Large blocks lift past a rising cone of dust and the broken lip cools to charcoal.
import { fracture, stamp, plume, grains } from '../../../spec/src/debris';
import { cycle16, front, shunt } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  chips,
  fade,
  swell,
  paint,
  streak,
  flat,
  taper,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'shadow',
    phase: 'telegraph',
    lifetime: 0.44,
    size: 2.73,
    sizeOverLifetime: [
      [0, 0.11],
      [0.91, 1],
      [1, 1],
    ],
    color: swell('#3b3129', '#0f0b0b'),
    render: flat('soft_circle', -5),
  }),
  ...at(
    [0.07, 2.02, 0],
    part({
      id: 'drop',
      phase: 'telegraph',
      lifetime: 0.305,
      size: 0.74,
      velocity: [-0.18, -5.768, 0.044],
      color: fade('#ffcd76', '#fb6d21'),
      render: streak(0.031, 2, 1.21, sprite('pressure_core')),
    }),
  ),
  stamp('pit', 'pit_chipped', 2.66, fade('#946952', '#473a32'), 2.78),
  stamp('lip', 'ground_crack_a', 3.66, fade('#ff7c22', '#92390f'), 2.43, 0.017, -2),
  stamp('hot', 'zone_mine_cracks', 2.16, fade('#ffb835', '#a8380d'), 1.78, 0.1, -1),
  front('pulse', 4.07, 0.56, fade('#fff2c8', '#be6237', 0.67)),
  front('push', 4.16, 1.69, swell('#aa8058', '#817670', 0.9), 0.09, true),
  part({
    id: 'slab',
    phase: 'impact',
    lifetime: 0.78,
    size: 1.69,
    textureSheet: cycle16(),
    color: fade('#ffba66', '#ec5512', 0.83),
    render: taper(0.56, 0.88, 0.84, sprite('pressure_wall'), 0, 48),
  }),
  part({
    id: 'core',
    phase: 'impact',
    size: 1.74,
    lifetime: 0.516,
    color: fade('#fff5cc', '#ff6c12'),
    render: paint(sprite('contact_burst'), 2, 1.52),
  }),
  plume('tower', 'smoke_plume', swell('#d5c0a6', '#9e9c9f'), 2.71, 2.47, 0.092, [0.072, 0.23, 0.11]),
  fracture('scoria', 23, 3.47, 1.86, [0.134, 0.37], fade('#c79263', '#725641'), 'rock_chips', {
    gravity: 8.03,
    life: [0.91, 1.53],
  }),
  ...shunt('chips', 11, 2.16, 1.69, fade('#d2b38e', '#ac8c6b')),
  grains('embers', 62, 0.29, 1.51, 2.23, 4.81, [0.76, 1.38], [0.017, 0.048], fade('#fff4ca', '#ec6326')),
];
export default defineEffect({
  id: 'ground_slam/crater',
  style: 'realistic',
  taxonomy: {
    role: 'ground_slam',
    attach: ['caster', 'area'],
    lifecycle: 'one_shot',
    intensity: 'ultimate',
    perf: 'pc',
  },
  seed: 77,
  duration: 3.21,
  phases: phases(['telegraph', 0.356], ['impact', 1.24], ['linger', 2.23], ['dissipation', 3.21]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    earth: {
      hot: fade('#dfbd87', '#705337'),
      lip: fade('#aa8a5b', '#62513a'),
      drop: fade('#ae926c', '#94745f'),
      core: fade('#f4daa8', '#b8874d'),
      slab: fade('#ffedd5', '#a28a71'),
      scoria: fade('#dbb787', '#776756'),
    },
  }),
  emitters,
  rigView: 'elevated',
  lights: [
    {
      id: 'fault',
      anchor: 'target',
      phase: 'impact',
      color: 'element',
      range: 2.46,
      intensity: [
        [0, 3.1],
        [0.27, 1.06],
        [1, 0.03],
      ],
    },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.074, frequency: 17, seconds: 0.24 }] },
});
