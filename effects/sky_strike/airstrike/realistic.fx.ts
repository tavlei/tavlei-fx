// A paired streak passes overhead. Four staggered blasts walk across the ground underneath, driving ash away from a trail of smoking craters.
import { filings } from '../../../spec/src/voltage';
import { plume, skirt } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { plunge } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sprite,
  clip,
  sheet,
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
const walk = Array.from({ length: 4 }, (_, i) => {
  const foot: Vec3 = [-0.99 + 0.661 * i, 0.027, -0.27 + 0.177 * i],
    top: Vec3 = [foot[0] - 0.27, 1.91, foot[2] - 0.124],
    delay = 0.224 * i;
  return [
    ...plunge({
      id: 'iron_' + i,
      model: 'shell',
      size: 0.63,
      flight: 0.347,
      delay,
      lead: 0.594,
      top,
      foot,
      turn: [-4, 8, 9],
      glow: fade('#ffc783', '#ff6f19'),
    }),
    ...at(
      foot,
      part({
        id: 'hole_' + i,
        phase: 'impact',
        lifetime: 2.93 - delay,
        size: 1.47,
        color: fade('#945239', '#513222'),
        render: flat(sprite('pit_chipped'), -3),
      }),
      delay,
    ),
    ...at(
      [foot[0], 0.48, foot[2]],
      part({
        id: 'flash_' + i,
        phase: 'impact',
        lifetime: 0.85,
        size: 1.78,
        velocity: [0.084, 0.43, 0],
        textureSheet: sheet,
        color: fade('#ffffff'),
        render: paint(clip('fire_explosion_s13'), 1, 1.24),
      }),
      delay,
    ),
    ...at(foot, front('wave_' + i, 1.96, 0.5, fade('#ffb55a', '#d44a19')), delay),
    ...at(
      foot,
      plume('dust_' + i, 'smoke_plume', swell('#ccb09c', '#847f86'), 1.898, 2.07, 0, [0.16, 0.44, 0]),
      delay + 0.16,
    ),
    ...at(foot, filings('embers_' + i, 'impact', 17, 1.11, [0, 1.94, 0.057], 0.862), delay),
  ];
}).flat();
const emitters: Emitter[] = [
  ...at(
    [-1.71, 2.21, -0.2],
    part({
      id: 'track',
      phase: 'telegraph',
      lifetime: 0.442,
      velocity: [8.13, 0.06, 0.03],
      size: 0.171,
      color: swell('#f3f0d7', '#7e90bc'),
      render: streak(0.095, 2, 1.29, sprite('pressure_pick')),
    }),
  ),
  ...at(
    [-1.71, 2.05, -0.2],
    part({
      id: 'engine',
      phase: 'telegraph',
      lifetime: 0.44,
      velocity: [8.1, 0.06, 0.03],
      size: 0.093,
      color: swell('#ffe684', '#8998a8'),
      render: streak(0.13, 2, 1.35, sprite('pressure_pick')),
    }),
  ),
  ...walk,
  skirt('ground', swell('#ba8661', '#846753', 0.7), 0.89, 1.04, 1.23, 0.24),
];
export default defineEffect({
  id: 'sky_strike/airstrike',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  seed: 78,
  duration: 3.69,
  phases: phases(['telegraph', 0.594], ['impact', 1.783], ['linger', 2.68], ['dissipation', 3.69]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: {
      track: fade('#84919e', '#d7d5c8'),
      ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => ['flash_' + i, fade('#e4b27c', '#956e42')])),
      ...Object.fromEntries(
        Array.from({ length: 4 }, (_, i) => ['iron_' + i + '_trail', fade('#b2b4b3', '#777a81')]),
      ),
    },
  }),
  emitters,
  lights: [
    {
      id: 'blast',
      phase: 'impact',
      anchor: 'target',
      color: 'element',
      range: 2.14,
      intensity: [
        [0, 1.35],
        [0.15, 0.49],
        [0.26, 1.77],
        [0.43, 0.7],
        [0.57, 1.87],
        [0.83, 0.48],
        [1, 0],
      ],
    },
  ],
});
