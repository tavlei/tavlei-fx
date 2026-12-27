// A warning triangle hovers at the head of a danger lane. Three rows of icy chevrons mark the direction of the avalanche.
import { cel, bands, pop } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, flat, phases, at, stroke, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    stroke('lane_' + (s + 1), 'loop', [-1.46, 0, s * 0.794], [1.46, 0, s * 0.794], 0.091, 2.19, solid('#ff9b45'), {
      anchor: 'source',
      texture: 'disc',
    }),
  ),
  ...at(
    [-1.09, 0.408, 0],
    cel({ id: 'warning', phase: 'loop', map: 'rime_warning', frames: 1, size: 1.141, lifetime: 2.19, order: 3 }),
  ),
  ...Array.from({ length: 3 }, (_, i) =>
    [-1, 1].flatMap((s) =>
      stroke(
        'chevron_' + i + '_' + (s + 1),
        'loop',
        [-0.418 + i * 0.639, 0.06, s * 0.54],
        [0.048 + i * 0.639, 0.06, 0],
        0.135,
        2.19,
        bands([0, '#3894e3'], [0.19 + i * 0.209, '#f3fff9'], [0.374 + i * 0.209, '#3894e3']),
        { anchor: 'source', order: 2, texture: 'disc' },
      ),
    ),
  ).flat(),
  ...ring(5, (a, i) =>
    at(
      [-1.08, 0.16, stable(0.43 * Math.sin(a))],
      cel({
        id: 'rolling_' + i,
        phase: 'loop',
        map: 'rime_roller',
        frames: 24,
        size: 0.236,
        lifetime: 1.376,
        velocity: [1.79, 0, 0],
        order: 2,
        sizeOverLifetime: pop,
      }),
      i * 0.412,
    ),
  ),
];
export default defineEffect({
  id: 'telegraph/avalanche',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 70,
  duration: 2.19,
  phases: phases(['loop', 2.19]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
