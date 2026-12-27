// Black glass blades float in a ring above a molten seam. A blocked blow pushes the blades outward and ignites each edge.
import { cel, implode } from '../../../spec/src/cels';
import { slag, forgeWall } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, stable, radial, ring, colors } from '../../../spec/src/layers';
const lobe = (i: number) => (i % 3) * 0.113;
const emitters: Emitter[] = [
  cel({
    id: 'seam',
    phase: 'loop',
    map: 'forge_caldera',
    frames: 24,
    size: 2.297,
    lifetime: 3.51,
    ground: true,
    order: -1,
  }),
  ...ring(9, (a, i) =>
    at(
      radial(a, 0.937, 0.281),
      cel({
        id: 'blade_' + i,
        phase: 'loop',
        map: 'forge_blade',
        frames: 1,
        size: 1.382 + lobe(i),
        lifetime: 3.51,
        rotation: stable(-21 * Math.cos(a)),
        sizeOverLifetime: [
          [0, 0.941],
          [0.318, 1.061],
          [0.736, 0.861],
          [1, 0.941],
        ],
        order: 1,
      }),
    ),
  ),
  ...ring(9, (a, i) =>
    at(
      radial(a, 1.017, 0.291),
      cel({
        id: 'retort_' + i,
        phase: 'proc',
        anchor: 'source',
        map: 'forge_blade',
        frames: 1,
        rotation: stable(-53 * Math.cos(a)),
        velocity: radial(a, 0.789, 0.327),
        lifetime: 0.79,
        size: 1.104,
        sizeOverLifetime: implode,
        order: 3,
      }),
      i * 0.022,
    ),
  ),
  forgeWall({
    id: 'pulse',
    phase: 'proc',
    anchor: 'source',
    radius: 0.717,
    top: 1.24,
    height: 0.627,
    lifetime: 0.888,
  }),
  slag({
    id: 'chips',
    phase: 'proc',
    anchor: 'source',
    radius: 0.91,
    speed: 0.653,
    height: 0.583,
    count: 17,
    lifetime: 0.946,
    size: 0.172,
  }),
];
export default defineEffect({
  id: 'shield/obsidian',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'caster'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 73,
  duration: 3.51,
  phases: phases(['loop', 3.51], ['proc', 1.121]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
