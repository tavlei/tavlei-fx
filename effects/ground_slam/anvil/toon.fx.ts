// Horned banks of rock thrust up on opposing sides of a crack, slam shut and squeeze a sheet of sparks through the middle.
import { cel, bands, implode, ink } from '../../../spec/src/cels';
import { plume, forgeWall } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, streak, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 1.094, 0.358, 0],
      cel({
        id: 'jaw_' + (s + 1),
        phase: 'anticipation',
        anchor: 'target',
        map: 'forge_vent',
        frames: 24,
        velocity: [-s * 2.602, 0, 0],
        lifetime: 0.38,
        size: 1.194,
        rotation: s * -32,
        order: 1,
      }),
    ),
  ),
  cel({
    id: 'shear',
    phase: 'impact',
    map: 'forge_rift',
    size: 3.187,
    ground: true,
    lifetime: 1.416,
    order: -2,
    color: ink('#ffffff'),
  }),
  ...Array.from({ length: 5 }, (_, i) =>
    at(
      [0.069, 0.148, i * 0.361 - 0.735],
      part({
        id: 'flare_' + i,
        phase: 'impact',
        shape: sphere(0.154),
        count: 11,
        speed: [0.493, 1.107],
        velocity: [0.107, 3.761, 0.032],
        gravity: 8.17,
        lifetime: [0.597, 1.214],
        collision: bounce,
        color: bands([0, '#fff77d'], [0.32, '#ff8a20'], [0.864, '#cf3e31']),
        size: [0.063, 0.141],
        sizeOverLifetime: implode,
        render: streak(0.077, 3, 1, 'streak'),
      }),
      i * 0.039,
    ),
  ).flat(),
  forgeWall({ id: 'squeeze', phase: 'impact', radius: 0.479, top: 0.189, height: 1.546, lifetime: 0.607 }),
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.637, 0.243, 0],
      plume({ id: 'ash_' + (s + 1), phase: 'linger', size: 1.66, count: 3, lifetime: 1.092, up: 0.709 }),
      0.113,
    ),
  ),
];
export default defineEffect({
  id: 'ground_slam/anvil',
  style: 'toon',
  taxonomy: {
    role: 'ground_slam',
    attach: ['caster', 'area'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 73,
  duration: 1.871,
  phases: phases(['anticipation', 0.337], ['impact', 0.676], ['linger', 1.223], ['dissipation', 1.871]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
