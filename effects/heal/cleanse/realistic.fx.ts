// A heavy crown of water collapses down the body. It throws dark grit clear before running out in concentric ripples.
import { thread, inks, haze } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  fade,
  swell,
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
  ...haze('stain', [0, 0.962, -0.143], 2.024, 1.224, { tint: '#39244b', gain: 0.815 }),
  ...ring(4, (a, i) => {
    const size = 1.22 + i * 0.137;
    return at(
      [0, 2.086 - i * 0.044, 0],
      part({
        id: 'wash_' + i,
        phase: 'anticipation',
        lifetime: 0.77,
        size,
        velocity: [0, -1.181, 0],
        gravity: 3.886,
        sizeOverLifetime: [
          [0, 0.565],
          [0.281, 1],
          [0.82, 1.059],
          [1, 1.544],
        ],
        color: swell('#edffff', '#37b8ff'),
        render: flat(sprite('optic_guard'), 1, 1.71),
      }),
      0.117 * i,
    );
  }),
  ...ring(14, (a, i) =>
    thread(
      'rain_' + i,
      radial(a, 0.541, 1.867),
      radial(a, 0.779, 0.034),
      0.103,
      0.617,
      fade('#b8ffff', '#309bf8'),
      { time: 0.026 * i, count: 2, spread: 0.068, stretch: 0.128, rise: 0.159 },
    ),
  ),
  ...at(
    [0, 0.913, 0],
    part({
      id: 'grime',
      phase: 'release',
      count: 47,
      lifetime: [0.351, 0.698],
      size: [0.037, 0.19],
      shape: sphere(0.417),
      speed: [0.864, 1.822],
      velocity: [0, 0.496, 0],
      gravity: 1.876,
      rotation: [-177, 178],
      textureSheet: chips,
      color: fade('#100f24', '#4b3273'),
      render: paint(sprite('facet_chips'), 4),
    }),
  ),
  ...ring(3, (a, i) => [
    part({
      id: 'splash_' + i,
      phase: 'release',
      lifetime: 0.886,
      time: 0.337 + i * 0.118,
      size: 2.281 + 0.383 * i,
      color: fade('#e5ffff', '#2497ea'),
      sizeOverLifetime: [
        [0, 0.397],
        [0.35, 0.911],
        [1, 1],
      ],
      render: flat(sprite('gate_silt'), 0, 1.563),
    }),
  ]),
  part({
    id: 'drain',
    phase: 'release',
    time: 0.245,
    lifetime: 1.205,
    size: 2.681,
    color: swell('#214c79', '#092e5d', 0.887),
    render: flat('soft_circle', -3),
  }),
  ...haze('remnant', [0, 0.445, -0.09], 1.732, 1.016, {
    phase: 'release',
    tint: '#1d4664',
    gain: 0.714,
    time: 0.331,
  }),
  ...shimmer(
    'purity',
    'release',
    [0, 0.54, 0.093],
    0.619,
    26,
    0.864,
    0.484,
    swell('#e8ffff', '#59caff'),
    0.459,
    0.813,
  ),
];
export default defineEffect({
  id: 'heal/cleanse',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.077,
  phases: phases(['anticipation', 0.562], ['release', 1.205], ['hold', 1.618], ['dissipation', 2.077]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    neutral: inks(emitters, {
      wash: swell('#fffde7', '#cfb8ed'),
      rain: fade('#ffffed', '#c2c9d2'),
      splash: fade('#fff9d5', '#ad97e1'),
      purity: swell('#fdf9fc', '#e0caf2'),
    }),
  }),
  emitters,
});
