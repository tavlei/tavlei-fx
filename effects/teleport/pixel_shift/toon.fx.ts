// A rising scan bar disassembles a tile silhouette, sends its pixels across the gap and rebuilds the exit from the ground up.
import { cel, bands, pop, implode, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  solid,
  paint,
  flat,
  taper,
  phases,
  part,
  at,
  stroke,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'grid', phase: 'anticipation', map: 'coil_phase', size: 1.406, lifetime: 0.753, order: -1 }),
  ...Array.from({ length: 7 }, (_, i) =>
    stroke(
      'scan_' + i,
      'anticipation',
      [-0.57, i * 0.167 - 0.48, 0.017],
      [0.57, i * 0.167 - 0.48, 0.017],
      0.092,
      0.184,
      ink('#d1ff8c'),
      { anchor: 'source', texture: 'disc', time: i * 0.089, order: 3 },
    ),
  ).flat(),
  cel({
    id: 'stream',
    phase: 'travel',
    map: 'coil_phase',
    rate: 19,
    lifetime: 0.362,
    size: 0.539,
    rotation: [-76, 89],
    shape: sphere(0.193),
    speed: 0.36,
    noise: drift(0.293),
    order: 1,
  }),
  part({
    id: 'trail',
    phase: 'travel',
    rate: 77,
    shape: sphere(0.211),
    speed: 0.46,
    velocity: [0, 0.2, 0],
    lifetime: 0.477,
    size: 0.094,
    sizeOverLifetime: implode,
    color: bands([0, '#79fff3'], [0.53, '#af6cff']),
    render: paint('disc', 2),
  }),
  ...Array.from({ length: 7 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) =>
      at(
        [j * 0.303 - 0.303, i * 0.17 - 0.512, 0],
        part({
          id: 'tile_' + i + '_' + j,
          phase: 'impact',
          size: 0.236,
          lifetime: 0.79 - i * 0.049,
          sizeOverLifetime: pop,
          color: solid((i + j) % 2 ? '#37cbbf' : '#7455bf'),
          render: taper(0.792, 0.792, 0.65, 'disc', 0, 4),
        }),
        i * 0.057 + j * 0.013,
      ),
    ).flat(),
  ).flat(),
  cel({
    id: 'seal',
    phase: 'impact',
    map: 'coil_hex',
    frames: 24,
    lifetime: 0.86,
    size: 1.74,
    sizeOverLifetime: pop,
    order: 3,
  }),
];
export default defineEffect({
  id: 'teleport/pixel_shift',
  style: 'toon',
  taxonomy: {
    role: 'teleport',
    attach: ['unit', 'point'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.26,
  phases: phases(['anticipation', 0.72], ['travel', 1.31], ['impact', 1.933], ['dissipation', 2.26]),
  motion: { kind: 'straight' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
