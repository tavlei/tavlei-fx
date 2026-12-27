// A serrated fault line glows between rows of dark basalt columns. Small jets travel the length of the crack in sequence.
import { cel, glint, ink } from '../../../spec/src/cels';
import { jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, solid, streak, flat, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    Array.from({ length: 6 }, (_, i) =>
      at(
        [i * 0.427 - 1.089, 0.124, s * 0.487],
        cel({
          id: 'teeth_' + (s + 1) + '_' + i,
          phase: 'loop',
          map: 'forge_vent',
          frames: 24,
          size: 0.671 + (i % 3) * 0.153,
          cycles: 1 + (i % 2),
          lifetime: 3.76,
          order: s,
        }),
      ),
    ).flat(),
  ),
  ...Array.from({ length: 7 }, (_, i) =>
    at(
      [i * 0.347 - 1.017, 0.34, 0],
      jet({
        id: 'flame_' + i,
        phase: 'loop',
        anchor: 'source',
        lifetime: 1.757,
        size: 1.019 + (i % 2) * 0.209,
        cycles: 3,
        order: 2,
      }),
      i * 0.51,
    ),
  ).flat(),
  ...stroke('fissure', 'loop', [-1.462, 0.028, 0], [1.462, 0.028, 0], 0.341, 3.76, solid('#f76222'), {
    anchor: 'source',
    texture: 'disc',
    order: -2,
  }),
  ...Array.from({ length: 5 }, (_, i) =>
    at(
      [i * 0.514 - 1.081, 0.21, 0],
      part({
        id: 'spark_' + i,
        phase: 'loop',
        lifetime: 1.107,
        size: [0.059, 0.127],
        shape: sphere(0.134),
        count: 9,
        speed: 0.52,
        noise: drift(0.248),
        velocity: [0, 1.181, 0],
        gravity: 1.39,
        sizeOverLifetime: glint,
        color: ink('#ffc757'),
        render: streak(0.123, 3, 1, 'streak'),
      }),
      i * 0.738,
    ),
  ).flat(),
];
export default defineEffect({
  id: 'zone/basalt_fault',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 3.76,
  phases: phases(['loop', 3.76]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
