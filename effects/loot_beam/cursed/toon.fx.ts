// A black beam carries a pink core over a marked drop. An eye blinks above the item as small flecks fall against the beam.
import { cel, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  solid,
  paint,
  phases,
  part,
  at,
  stroke,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...stroke('beam', 'loop', [0, -0.933, 0], [0, 1.382, 0], 0.281, 3.437, solid('#4e378f'), {
    anchor: 'source',
    texture: 'disc',
  }),
  ...stroke('core', 'loop', [0, -0.81, 0.017], [0, 1.264, 0.017], 0.086, 3.437, solid('#ff4f9b'), {
    anchor: 'source',
    order: 1,
    texture: 'disc',
  }),
  ...at(
    [0, -0.932, 0],
    cel({
      id: 'circle',
      phase: 'loop',
      map: 'dusk_glyph',
      ground: true,
      frames: 24,
      lifetime: 3.437,
      size: 1.951,
    }),
  ),
  ...at(
    [0, 1.039, 0.076],
    cel({ id: 'alarm', phase: 'loop', map: 'dusk_eye', frames: 24, size: 1.179, lifetime: 3.437, order: 3 }),
  ),
  ...ring(10, (a, i) =>
    at(
      radial(a, 0.386, 0.991),
      part({
        id: 'glow_' + i,
        phase: 'loop',
        lifetime: 1.7,
        shape: sphere(0.167),
        count: 4,
        size: [0.071, 0.16],
        velocity: radial(a, 0.106, -0.984),
        noise: drift(0.187),
        color: ink(i % 3 ? '#774ed2' : '#ff6fab'),
        sizeOverLifetime: glint,
        render: paint('star', 2),
      }),
      i * 0.336,
    ),
  ),
];
export default defineEffect({
  id: 'loot_beam/cursed',
  style: 'toon',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 74,
  duration: 3.437,
  phases: phases(['loop', 3.437]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
