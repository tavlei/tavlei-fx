// Six chains clatter out of the ground, form a cage and split apart all at once. A rune stays visible under the falling links.
import { cel, pop, bloom, implode, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, streak, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'lock',
    phase: 'anticipation',
    anchor: 'target',
    map: 'dusk_glyph',
    frames: 24,
    ground: true,
    size: 3.149,
    lifetime: 1.993,
    order: -1,
    sizeOverLifetime: bloom,
  }),
  ...ring(6, (a, i) =>
    Array.from({ length: 6 }, (_, j) =>
      at(
        radial(a, 1.018, 0.137 + j * 0.245),
        cel({
          id: 'link_' + i + '_' + j,
          phase: 'impact',
          map: 'dusk_chain',
          frames: 1,
          size: 0.431,
          rotation: j % 2 ? 11 : -11,
          lifetime: 1.319 - j * 0.071,
          sizeOverLifetime: pop,
          order: i % 2,
        }),
        j * 0.066 + i * 0.021,
      ),
    ).flat(),
  ),
  ...ring(6, (a, i) =>
    at(
      radial(a, 1.013, 1.546),
      cel({
        id: 'break_' + i,
        phase: 'dissipation',
        map: 'dusk_thorn',
        frames: 1,
        rotation: i * 59,
        size: 0.509,
        velocity: radial(a, 0.924, 0.23),
        gravity: 5.7,
        lifetime: 0.704,
        sizeOverLifetime: implode,
        order: 2,
      }),
    ),
  ),
  part({
    id: 'spit',
    phase: 'impact',
    shape: circle(1.031),
    count: 26,
    size: [0.08, 0.137],
    speed: 0.417,
    velocity: [0, 1.638, 0],
    gravity: 1.671,
    lifetime: 0.843,
    color: ink('#fa4e91'),
    sizeOverLifetime: implode,
    render: streak(0.128, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'ground_slam/chain_cage',
  style: 'toon',
  taxonomy: {
    role: 'ground_slam',
    attach: ['area', 'caster'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 74,
  duration: 2.097,
  phases: phases(['anticipation', 0.392], ['impact', 0.989], ['hold', 1.316], ['dissipation', 2.097]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
