// A violet shroud billows up from the ground, splits down the middle and scatters into a climbing flock of ravens.
import { cel, bands, bloom, implode } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, fade, streak, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'shroud',
    phase: 'impact',
    map: 'dusk_mist',
    size: [0.698, 1.226],
    lifetime: [0.63, 0.938],
    velocity: [0, 1.427, 0],
    shape: sphere(0.247),
    speed: 0.544,
    noise: drift(0.261),
    count: 12,
    sizeOverLifetime: bloom,
    order: -1,
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const s = i % 2 ? 1 : -1;
    return at(
      [s * 0.062, 0.347 + i * 0.083, 0],
      cel({
        id: 'bird_' + i,
        phase: 'linger',
        map: 'dusk_crow',
        frames: 24,
        cycles: 3 + (i % 3),
        rotation: ((i % 5) - 2) * 8,
        velocity: [0.629 + (i % 4) * 0.197, 1.466 - i * 0.068, -0.201 + (i % 5) * 0.078],
        lifetime: 1.19 + (i % 3) * 0.114,
        size: 0.597 + (i % 4) * 0.121,
        shape: sphere(0.133),
        noise: drift(0.249),
        sizeOverLifetime: [
          [0, 0.107],
          [0.167, 1],
          [0.779, 0.959],
          [1, 0.02],
        ],
        order: (i % 3) + 1,
      }),
      i * 0.036,
    );
  }).flat(),
  part({
    id: 'trace',
    phase: 'impact',
    size: 2.54,
    lifetime: 1.641,
    color: fade('#9d54ea', '#3e2c84'),
    sizeOverLifetime: implode,
    render: flat('ring_hard', -2),
  }),
  part({
    id: 'feathers',
    phase: 'linger',
    size: [0.059, 0.161],
    count: 36,
    shape: sphere(0.452),
    speed: 0.621,
    velocity: [0.071, 0.718, 0],
    gravity: 1.388,
    lifetime: 1.128,
    color: bands([0, '#f454bd'], [0.441, '#684cb4']),
    sizeOverLifetime: implode,
    render: streak(0.183, 2, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'death/ravens',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 74,
  duration: 2.283,
  phases: phases(['impact', 0.474], ['linger', 1.267], ['dissipation', 2.283]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
