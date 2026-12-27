// A tiny pufferfish inflates as it sails toward a target. Its spines fling out through a corona of bubbles.
import { cel, bands, bloom, implode, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, streak, phases, part, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'inhale',
    phase: 'anticipation',
    map: 'tide_urchin',
    frames: 24,
    size: 0.71,
    lifetime: 0.306,
    sizeOverLifetime: [
      [0, 0.109],
      [0.46, 0.721],
      [1, 1],
    ],
  }),
  cel({
    id: 'float',
    phase: 'travel',
    map: 'tide_urchin',
    frames: 24,
    cycles: 2,
    size: 1.037,
    lifetime: 0.879,
    space: 'local',
    sizeOverLifetime: [
      [0, 0.689],
      [0.746, 1],
      [1, 1.248],
    ],
    order: 2,
  }),
  part({
    id: 'bubbles',
    phase: 'travel',
    count: 1,
    rate: 24,
    lifetime: 0.686,
    shape: sphere(0.234),
    speed: 0.142,
    size: [0.115, 0.289],
    velocity: [-0.228, 0.479, 0],
    sizeOverLifetime: bloom,
    color: ink('#2ba6e0'),
    render: paint('ring_hard', 1),
  }),
  ...ring(11, (a, i) => [
    part({
      id: 'spine_' + i,
      phase: 'impact',
      lifetime: 0.631,
      velocity: [stable(1.43 * Math.cos(a)), stable(1.43 * Math.sin(a) + 0.27), 0],
      size: 0.149,
      color: bands([0, '#ffcc48'], [0.417, '#ec6052']),
      sizeOverLifetime: implode,
      render: streak(0.173, 2, 1, 'streak'),
    }),
  ]),
  cel({
    id: 'foam',
    phase: 'impact',
    map: 'tide_lace',
    frames: 24,
    size: 1.689,
    lifetime: 0.62,
    sizeOverLifetime: out,
    order: 1,
  }),
  part({
    id: 'boil',
    phase: 'impact',
    count: 28,
    size: [0.114, 0.289],
    shape: sphere(0.24),
    speed: [0.41, 1.03],
    velocity: [0, 0.68, 0],
    lifetime: [0.479, 0.826],
    noise: drift(0.18),
    sizeOverLifetime: glint,
    color: ink('#40daca'),
    render: paint('ring_hard', 3),
  }),
];
export default defineEffect({
  id: 'projectile/pufferfish',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 72,
  duration: 2.068,
  phases: phases(['anticipation', 0.29], ['travel', 1.159], ['impact', 1.481], ['dissipation', 2.068]),
  motion: { kind: 'arc', height: 0.553 },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
