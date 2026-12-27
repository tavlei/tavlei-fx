// Layered crescent plumes flex behind a unit. A rotating pair of stars casts tiny fragments down its back.
import { cel, bands, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'wings', phase: 'loop', map: 'astro_plume', frames: 24, lifetime: 2.6, size: 3.27, order: -1 }),
  ...[-1, 1].flatMap((s) =>
    Array.from({ length: 6 }, (_, i) =>
      at(
        [s * (0.43 + i * 0.15), 0.44 - i * 0.075, -0.19],
        part({
          id: 'dust_' + (s + 1) + '_' + i,
          phase: 'loop',
          count: 3,
          size: [0.04, 0.145],
          lifetime: 1.13,
          velocity: [s * 0.29, 0.19, 0.12],
          gravity: 1.39,
          shape: sphere(0.072),
          speed: 0.14,
          color: bands([0, '#fff3ae'], [0.5, '#ed84bc'], [0.79, '#8244d0']),
          sizeOverLifetime: glint,
          render: paint('star', 1),
        }),
        i * 0.42,
      ),
    ).flat(),
  ),
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.79, 0.29, -0.15],
      part({
        id: 'star_' + (s + 1),
        phase: 'loop',
        size: 0.25,
        lifetime: 2.6,
        sizeOverLifetime: [
          [0, 0.66],
          [0.33, 1.29],
          [0.72, 0.86],
          [1, 0.66],
        ],
        color: solid('#fff4a4'),
        render: paint('star', 2),
      }),
    ),
  ),
];
export default defineEffect({
  id: 'aura/crescent_wings',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 68,
  duration: 2.6,
  phases: phases(['loop', 2.6]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
