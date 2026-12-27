// Two scorched pillars flank a churning molten passage. Four red blades hover around the opening as hot vapour escapes.
import { cel, glint, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, solid, paint, taper, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'eye',
    phase: 'loop',
    map: 'forge_caldera',
    frames: 24,
    lifetime: 3.976,
    cycles: 2,
    size: 2.441,
    order: -2,
  }),
  part({
    id: 'pass',
    phase: 'loop',
    size: 1.024,
    lifetime: 3.976,
    color: solid('#291129'),
    render: paint('disc', -1),
  }),
  cel({
    id: 'iris',
    phase: 'loop',
    map: 'forge_scythe',
    frames: 24,
    cycles: 3,
    lifetime: 3.976,
    size: 1.327,
    order: 1,
  }),
  ...[-1, 1].flatMap((s) => [
    ...at(
      [1.097 * s, -0.94, 0],
      part({
        id: 'post_' + (s + 1),
        phase: 'loop',
        lifetime: 3.976,
        size: 1,
        color: white,
        render: taper(0.288, 0.17, 1.59, { file: 'textures/toon/forge_lavawall.png' }, 1, 6),
      }),
    ),
    ...at(
      [1.097 * s, 0.856, 0],
      cel({
        id: 'torch_' + (s + 1),
        phase: 'loop',
        map: 'forge_jet',
        frames: 24,
        cycles: 5,
        size: 1.106,
        lifetime: 3.976,
        order: 2,
      }),
    ),
    ...at(
      [s * 0.74, 0.95, 0],
      cel({
        id: 'fang_top_' + (s + 1),
        phase: 'loop',
        map: 'forge_blade',
        frames: 1,
        rotation: -s * 26,
        size: 1.02,
        lifetime: 3.976,
        order: 3,
      }),
    ),
    ...at(
      [s * 0.65, -0.866, 0],
      cel({
        id: 'fang_base_' + (s + 1),
        phase: 'loop',
        map: 'forge_blade',
        frames: 1,
        rotation: s * 28,
        size: 0.842,
        lifetime: 3.976,
        order: 3,
      }),
    ),
  ]),
  part({
    id: 'steam',
    phase: 'loop',
    size: [0.078, 0.188],
    count: 0,
    rate: 18.879,
    velocity: [0, 0.621, 0.838],
    lifetime: 1.071,
    noise: drift(0.242),
    shape: sphere(0.72),
    color: ink('#ffa549'),
    sizeOverLifetime: glint,
    render: paint('disc', 3),
  }),
];
export default defineEffect({
  id: 'portal/infernal_gate',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'game_changer', perf: 'pc' },
  seed: 73,
  duration: 3.976,
  phases: phases(['loop', 3.976]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
