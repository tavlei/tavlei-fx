// A narrow column of water breaks into a crown of droplets. The returning jet launches a second, shallower ripple.
import { grains, spray } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  clip,
  sheet,
  fade,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.531, 0],
    part({
      id: 'crown',
      phase: 'impact',
      size: 1.71,
      lifetime: 1.04,
      textureSheet: sheet,
      velocity: [0, 0.08, 0],
      color: fade('#ffffff', '#ffffff', 0.74),
      render: paint(clip('water_splash_r5_s702'), 0, 0.87),
    }),
  ),
  ...[0, 0.461].map((time, i) =>
    part({
      id: 'wave_' + i,
      phase: 'impact',
      time,
      lifetime: 1.64 - i * 0.17,
      size: 3.56 - i * 0.91,
      textureSheet: sheet,
      sizeOverLifetime: [
        [0, 0.27],
        [0.51, 0.83],
        [1, 1.05],
      ],
      color: fade('#ffffff', '#ffffff', 0.79),
      render: flat(clip('ring_ripple_r5_s702'), -2, 1.05),
    }),
  ),
  part({
    id: 'hollow',
    phase: 'impact',
    size: 1.63,
    lifetime: 1.36,
    color: fade('#2a5c74', '#7cb0bd', 0.57),
    sizeOverLifetime: [
      [0, 0.37],
      [0.41, 1],
      [1, 1.28],
    ],
    render: flat('soft_circle', -3),
  }),
  spray('jet', [0.072, 2.89, 0.024], 0.72, 21, fade('#c4f2ff', '#5491ac'), [0.48, 0.93], [0.034, 0.081]),
  grains('drops', 47, 0.133, 1.72, 2.14, 8.37, [0.52, 0.84], [0.023, 0.052], fade('#ecffff', '#8bb6ce'), 0.046),
  ...ring(8, (a, i) =>
    at(
      radial(a, 0.21, 0.09),
      part({
        id: 'rim_' + i,
        phase: 'impact',
        count: 3,
        size: [0.033, 0.075],
        shape: sphere(0.093),
        velocity: radial(a, 1.36, 1.71),
        gravity: 7.38,
        lifetime: 0.55,
        color: fade('#d8f2ff', '#529ac4'),
        render: streak(0.076, 1, 1.09),
      }),
      (i % 2) * 0.033,
    ),
  ),
];
export default defineEffect({
  id: 'impact_surface/liquid',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
