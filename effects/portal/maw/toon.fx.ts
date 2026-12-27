// Two rows of ivory teeth widen into a hungry gateway. Narrow wisps are pulled out of the air and swallowed by its centre.
import { cel, bands, bloom } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, glow, streak, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'jaws', phase: 'loop', map: 'dusk_maw', frames: 24, size: 3.016, lifetime: 2.697, order: 1 }),
  ...ring(12, (a, i) =>
    at(
      [stable(1.592 * Math.cos(a)), stable(1.423 * Math.sin(a)), 0],
      part({
        id: 'wisp_' + i,
        phase: 'loop',
        size: 0.168 + (i % 3) * 0.038,
        lifetime: 1.012,
        velocity: [stable(-1.52 * Math.cos(a)), stable(-1.36 * Math.sin(a)), 0],
        sizeOverLifetime: bloom,
        color: bands([0, '#805ddb'], [0.52, '#ff5e96'], [0.814, '#ffda68']),
        render: streak(0.097, 3, 1, 'streak'),
      }),
      i * 0.217,
    ),
  ),
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 1.051, -0.31, 0],
      cel({
        id: 'breath_' + (s + 1),
        phase: 'loop',
        map: 'dusk_mist',
        lifetime: 1.771,
        size: 1.593,
        sizeOverLifetime: bloom,
        velocity: [-0.354 * s, 0.427, 0],
        order: -1,
      }),
      s === 1 ? 0.673 : 0,
    ),
  ),
  part({
    id: 'glow',
    phase: 'loop',
    size: 0.64,
    lifetime: 2.697,
    color: solid('#f64c94', 0.41),
    sizeOverLifetime: [
      [0, 0.29],
      [0.24, 1],
      [0.73, 0.091],
      [1, 0.29],
    ],
    render: glow(1.32, 2),
  }),
];
export default defineEffect({
  id: 'portal/maw',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'game_changer', perf: 'pc' },
  seed: 74,
  duration: 2.697,
  phases: phases(['loop', 2.697]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
