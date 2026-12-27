// An inward rush of water follows the diver. The narrow central splash falls back through its own ring, pushing a second wave out across the pool.
import { droplets, pool, ripple } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  fade,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  pool('blue', 'zone_puddle_pool', 2.617, 1.717, fade('#155b91', '#255885')),
  part({
    id: 'pull',
    phase: 'impact',
    size: 2.921,
    lifetime: 0.38,
    sizeOverLifetime: [
      [0, 1],
      [0.74, 0.421],
      [1, 0.072],
    ],
    color: fade('#91dbe9', '#1377a9'),
    render: flat(sprite('current_ripple'), 0, 1.158),
  }),
  ...at(
    [0, 0.137, 0],
    part({
      id: 'jet',
      phase: 'impact',
      count: 26,
      size: [0.09, 0.197],
      lifetime: [0.563, 1.117],
      shape: sphere(0.11),
      velocity: [0, 3.663, 0],
      gravity: 6.772,
      speed: [0.067, 0.431],
      color: fade('#edffff', '#5ce3fb'),
      render: streak(0.139, 2, 1.469),
    }),
    0.184,
  ),
  ...at(
    [0, 0.512, 0],
    part({
      id: 'core',
      phase: 'impact',
      size: 1.687,
      lifetime: 1.106,
      color: fade('#ffffff'),
      textureSheet: sheet,
      render: paint(clip('water_splash_s404'), 1, 1.382),
    }),
    0.152,
  ),
  ...droplets('rim', 19, 1.479, 2.39, 0.103, 5.937, 0.936, fade('#fffefe', '#8adcff'), {
    streak: 0.068,
    start: 0.161,
  }),
  ripple('first', 3.167, 1.114, 0.182, fade('#e0feff', '#308bbc')),
  ripple('second', 2.771, 0.914, 0.73, fade('#85e1ff', '#50c2eb')),
  ...at(
    [0, 0.108, 0],
    part({
      id: 'bubbles',
      phase: 'impact',
      lifetime: [0.446, 0.913],
      size: [0.097, 0.212],
      count: 24,
      shape: sphere(0.27),
      speed: [0.08, 0.422],
      color: fade('#e6fcff', '#51cbff'),
      render: paint(sprite('spring_sheen'), 2),
    }),
    0.623,
  ),
];
export default defineEffect({
  id: 'splash/dive',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 1.896,
  phases: phases(['impact', 1.062], ['linger', 1.536], ['dissipation', 1.896]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
