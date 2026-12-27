// A pencil of cold light draws a chain of icicles across the gap. After the beam shuts off the icicles fall in order.
import { cel, pop, bloom, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, solid, paint, flat, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'windup',
    phase: 'anticipation',
    map: 'rime_dendrite',
    size: 0.972,
    lifetime: 0.502,
    sizeOverLifetime: bloom,
  }),
  ...stroke('rim', 'release', [0, 0, 0], [2, 0, 0], 0.219, 0.918, ink('#3869c2'), {
    anchor: 'source',
    aim: true,
    texture: 'disc',
  }),
  ...stroke('shaft', 'release', [0, 0.026, 0], [2, 0.026, 0], 0.116, 0.872, ink('#bcffff'), {
    anchor: 'source',
    aim: true,
    texture: 'disc',
    order: 1,
  }),
  ...Array.from({ length: 8 }, (_, i) =>
    at(
      [0.209 + 0.219 * i, -0.131 - (i % 2) * 0.08, 0],
      cel({
        id: 'hanging_' + i,
        phase: 'release',
        anchor: 'source',
        aim: true,
        map: 'rime_spire',
        frames: 1,
        size: 0.52 + (i % 2) * 0.198,
        lifetime: 0.791 + (i % 3) * 0.058,
        rotation: 180,
        sizeOverLifetime: [
          [0, 0.04],
          [0.38, 0.98],
          [0.9, 1],
          [1, 0.78],
        ],
        order: 2,
      }),
      i * 0.038,
    ),
  ).flat(),
  ...Array.from({ length: 8 }, (_, i) =>
    at(
      [0.209 + 0.219 * i, -0.131 - (i % 2) * 0.08, 0],
      cel({
        id: 'broken_' + i,
        phase: 'dissipation',
        anchor: 'source',
        aim: true,
        map: 'rime_spire',
        frames: 1,
        size: 0.52 + (i % 2) * 0.198,
        lifetime: 0.46,
        gravity: 11.01,
        rotation: 180 + (i % 3) * 14,
        sizeOverLifetime: implode,
        order: 2,
      }),
      i * 0.031,
    ),
  ).flat(),
  cel({
    id: 'contact',
    phase: 'release',
    anchor: 'target',
    map: 'rime_flake',
    frames: 24,
    lifetime: 0.982,
    size: 1.03,
    sizeOverLifetime: pop,
    order: 3,
  }),
  part({
    id: 'haze',
    phase: 'hold',
    size: [0.053, 0.114],
    rate: 21,
    shape: sphere(0.087),
    lifetime: 0.665,
    speed: [0.48, 1.19],
    noise: drift(0.49),
    color: solid('#36c1ff'),
    sizeOverLifetime: glint,
    render: paint('star', 3),
  }),
];
export default defineEffect({
  id: 'beam/icicle',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 70,
  duration: 1.84,
  phases: phases(['anticipation', 0.24], ['release', 0.55], ['hold', 1.095], ['dissipation', 1.84]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
