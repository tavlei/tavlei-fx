// A pair of scout drones hover above a moving targeting ring and sweep the ground with three-dimensional sensor cones.
import { cel, bloom } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, flat, taper, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'boundary',
    phase: 'loop',
    size: 2.744,
    lifetime: 3.07,
    color: solid('#289fbb', 0.86),
    render: flat('ring_hard', -2),
  }),
  ...[-1, 1].flatMap((s) => [
    ...at(
      [s * 0.82, 0.683, -0.05],
      cel({
        id: 'craft_' + (s + 1),
        phase: 'loop',
        map: 'coil_probe',
        frames: 24,
        lifetime: 3.07,
        cycles: 3,
        size: 1.164,
        rotation: -s * 8,
        order: 3,
      }),
    ),
    ...at(
      [s * 0.82, -0.085, -0.07],
      part({
        id: 'sensor_' + (s + 1),
        phase: 'loop',
        size: 1,
        lifetime: 3.07,
        color: solid('#26ece1', 0.28),
        sizeOverLifetime: [
          [0, 0.79],
          [0.26, 1.04],
          [0.544, 0.82],
          [0.794, 1.04],
          [1, 0.79],
        ],
        render: taper(0.364, 0.067, 0.739, 'disc', 0, 12),
      }),
    ),
    ...at(
      [s * 0.82, -0.082, -0.07],
      cel({
        id: 'track_' + (s + 1),
        phase: 'loop',
        map: 'coil_radar',
        frames: 24,
        lifetime: 3.07,
        cycles: 2,
        size: 0.879,
        ground: true,
        order: -1,
      }),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      at(
        [s * 0.82, 0.482, -0.05],
        part({
          id: 'sample_' + (s + 1) + '_' + i,
          phase: 'loop',
          lifetime: 0.622,
          size: 0.084,
          velocity: [-0.24 * s, -0.843, 0],
          sizeOverLifetime: bloom,
          color: solid('#daff8f'),
          render: paint('disc', 2),
        }),
        i * 0.51,
      ),
    ).flat(),
  ]),
];
export default defineEffect({
  id: 'aura/drone_swarm',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 71,
  duration: 3.07,
  phases: phases(['loop', 3.07]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
