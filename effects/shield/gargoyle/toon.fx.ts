// A horned stone face hangs inside a ring of interlocking chains. When struck it bares a second set of teeth and sheds curved sparks.
import { cel, pop, implode } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'stone', phase: 'loop', map: 'dusk_mask', frames: 24, size: 1.836, lifetime: 3.11, order: 1 }),
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.621, 0.322, -0.053],
      cel({
        id: 'horn_' + (s + 1),
        phase: 'loop',
        map: 'dusk_thorn',
        frames: 1,
        size: 1.76,
        rotation: s * 39,
        lifetime: 3.11,
        order: -2,
      }),
    ),
  ),
  ...ring(20, (a, i) =>
    at(
      [stable(1.296 * Math.cos(a)), stable(1.259 * Math.sin(a)), 0],
      cel({
        id: 'link_' + i,
        phase: 'loop',
        map: 'dusk_chain',
        frames: 1,
        rotation: i * 18,
        size: 0.543,
        lifetime: 3.11,
        order: (i % 2) - 1,
      }),
    ),
  ),
  cel({
    id: 'alarm',
    phase: 'proc',
    anchor: 'source',
    map: 'dusk_maw',
    frames: 24,
    size: 1.971,
    lifetime: 0.674,
    sizeOverLifetime: pop,
    order: 3,
  }),
  ...ring(9, (a, i) =>
    at(
      [stable(0.859 * Math.cos(a)), stable(0.859 * Math.sin(a)), 0],
      cel({
        id: 'chip_' + i,
        phase: 'proc',
        anchor: 'source',
        map: 'dusk_scythe',
        frames: 1,
        lifetime: 0.736,
        rotation: i * 40,
        size: 0.444,
        velocity: [stable(0.922 * Math.cos(a)), stable(0.922 * Math.sin(a)), 0.131],
        sizeOverLifetime: implode,
        order: 3,
      }),
    ),
  ),
];
export default defineEffect({
  id: 'shield/gargoyle',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'caster'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 74,
  duration: 3.11,
  phases: phases(['loop', 3.11], ['proc', 0.932]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
