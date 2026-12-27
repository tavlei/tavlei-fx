// A coral flower blooms at the feet and scatters mint crosses along two rising spirals of pollen.
import { cel, bands, bloom, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { circle, drift, paint, flat, phases, part, at, stroke, radial, colors } from '../../../spec/src/layers';
const path = (i: number, s: number): Vec3 => radial(i * 0.625 + s, 0.67, 0.23 + i * 0.132);
const emitters: Emitter[] = [
  cel({
    id: 'remedy',
    phase: 'impact',
    map: 'grove_crocus',
    ground: true,
    lifetime: 1.69,
    size: 2.98,
    sizeOverLifetime: [
      [0, 0.25],
      [0.36, 1.09],
      [0.74, 0.94],
      [1, 0.15],
    ],
    order: -1,
  }),
  ...[0, Math.PI].flatMap((s, j) =>
    Array.from({ length: 10 }, (_, i) =>
      at(
        path(i, s),
        part({
          id: 'drop_' + j + '_' + i,
          phase: 'linger',
          lifetime: 0.72,
          size: 0.124,
          velocity: [0, 0.42, 0],
          color: bands([0, '#fff8ab'], [0.5, '#fda336']),
          sizeOverLifetime: bloom,
          render: paint('disc', 2),
        }),
        i * 0.068,
      ),
    ).flat(),
  ),
  ...[0, Math.PI].flatMap((s, j) =>
    [0, 3, 6, 9].flatMap((i) =>
      [0, 1].flatMap((axis) => {
        const [x, y, z] = path(i, s);
        const h = axis ? 0.157 : 0,
          v = axis ? 0 : 0.157;
        return stroke(
          'restore_' + j + '_' + i + '_' + axis,
          'linger',
          [x - h, y - v, z],
          [x + h, y + v, z],
          0.089,
          0.65,
          ink('#4fea94'),
          { time: i * 0.068, order: 3, texture: 'disc' },
        );
      }),
    ),
  ),
  part({
    id: 'mist',
    phase: 'impact',
    shape: circle(0.69),
    count: 31,
    lifetime: [0.76, 1.47],
    size: [0.067, 0.137],
    velocity: [0, 1.14, 0],
    noise: drift(0.42),
    color: ink('#fff4bb'),
    sizeOverLifetime: glint,
    render: paint('star', 1),
  }),
];
export default defineEffect({
  id: 'heal/pollen_burst',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 69,
  duration: 1.87,
  phases: phases(['impact', 0.46], ['linger', 1.19], ['dissipation', 1.87]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
