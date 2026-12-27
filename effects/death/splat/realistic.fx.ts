// A glossy little slime compresses and bursts. Rings spread through the puddle as the last beads land.
import { inks } from '../../../spec/src/channel';
import { stage, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  fade,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const slime = fade('#bbed4d', '#589e23'),
  pool = fade('#86cb2a', '#649326', 0.94);
const emitters: Emitter[] = [
  ...stage('slime', 'puddle_sprite', [0, 0.026, 0], 0, 0.618, 1.524, {
    hue: vanishCoat(),
    spin: [0, -7, 0],
    curve: [
      [0, 0.871],
      [0.449, 1],
      [0.749, 1.101],
      [1, 0.287],
    ],
  }),
  part({
    id: 'puddle',
    phase: 'release',
    size: 2.887,
    lifetime: 1.675,
    sizeOverLifetime: [
      [0, 0.042],
      [0.19, 0.97],
      [0.529, 1],
      [1, 1.068],
    ],
    color: pool,
    render: flat(sprite('zone_puddle_pool'), -2, 1.236),
  }),
  ...at(
    [0, 0.041, 0],
    part({
      id: 'ripples',
      phase: 'release',
      size: 2.271,
      lifetime: 1.297,
      sizeOverLifetime: [
        [0, 0.126],
        [0.49, 0.768],
        [1, 1.214],
      ],
      color: slime,
      render: flat(sprite('pressure_lip'), 0, 1.252),
    }),
    0.306,
  ),
  ...ring(7, (a, i) =>
    at(
      [0, 0.379, 0.04],
      part({
        id: 'bead_' + i,
        phase: 'release',
        count: 9,
        lifetime: [0.548, 1.006],
        velocity: radial(a, 1.146 + 0.111 * (i % 5), 1.426 + 0.311 * (i % 4)),
        speed: [0.168, 0.841],
        shape: sphere(0.126),
        gravity: 8.176,
        collision: { ...bounce, bounce: 0.136 },
        size: [0.087, 0.24],
        color: slime,
        render: paint(sprite('scribe_globe'), 2, 1.691),
      }),
      i * 0.019,
    ),
  ),
  ...at(
    [0, 0.347, 0],
    part({
      id: 'spit',
      phase: 'release',
      size: 1.941,
      lifetime: 0.71,
      color: slime,
      render: paint(sprite('pit_splash'), 1, 1.226),
    }),
  ),
];
export default defineEffect({
  id: 'death/splat',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.341,
  phases: phases(['anticipation', 0.603], ['release', 1.084], ['dissipation', 2.341]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison', {
    water: inks(emitters, {
      slime: vanishCoat('#4ebaff'),
      bead: fade('#c0fffa', '#2c90eb'),
      puddle: fade('#328ace', '#2254a1', 0.883),
      ripples: fade('#ecffff', '#81bafe'),
      spit: fade('#73caf5', '#2b72ca'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
