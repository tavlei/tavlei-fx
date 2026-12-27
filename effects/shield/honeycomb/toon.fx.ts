// Seven outlined cells form a curved barrier. The central panel catches a hit and ripples a pulse through its neighbours.
import { cel, bands, bloom, implode, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'hub', phase: 'loop', map: 'coil_hex', frames: 24, lifetime: 2.77, size: 1.039, order: 1 }),
  ...ring(
    6,
    (a, i) =>
      at(
        [stable(0.838 * Math.cos(a)), stable(0.838 * Math.sin(a)), -0.209],
        cel({
          id: 'panel_' + i,
          phase: 'loop',
          map: 'coil_hex',
          frames: 24,
          cycles: 2,
          size: 1.027,
          lifetime: 2.77,
          rotation: 60 * i,
        }),
      ),
    1 / 12,
  ),
  ...ring(
    6,
    (a, i) =>
      at(
        [stable(0.813 * Math.cos(a)), stable(0.813 * Math.sin(a)), 0],
        part({
          id: 'wave_' + i,
          phase: 'proc',
          anchor: 'source',
          size: 0.624,
          lifetime: 0.532,
          color: bands([0, '#fffbb4'], [0.21, '#ffc358'], [0.57, '#ee7352']),
          sizeOverLifetime: bloom,
          render: paint('ring_hard', 3),
        }),
        0.19 + i * 0.023,
      ),
    1 / 12,
  ),
  part({
    id: 'return',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.236,
    size: 1.27,
    sizeOverLifetime: glint,
    color: solid('#ffdc88'),
    render: paint('flash', 4),
  }),
  cel({
    id: 'fragments',
    phase: 'proc',
    anchor: 'source',
    shape: sphere(0.25),
    speed: [0.518, 1.587],
    count: 15,
    size: 0.199,
    map: 'coil_hex',
    frames: 24,
    lifetime: 0.814,
    rotation: [0, 168],
    sizeOverLifetime: implode,
    order: 3,
  }),
];
export default defineEffect({
  id: 'shield/honeycomb',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'caster'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.77,
  phases: phases(['loop', 2.77], ['proc', 0.91]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
