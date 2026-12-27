// A scallop unfurls at the caster’s hand. The pearl rises out of its shell and rings three notes of visible sound.
import { cel, pop, bloom, out, ink } from '../../../spec/src/cels';
import { spray } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'shell',
    phase: 'anticipation',
    map: 'tide_shell',
    size: 1.69,
    lifetime: 1.099,
    sizeOverLifetime: bloom,
    order: 1,
  }),
  cel({
    id: 'gem',
    phase: 'release',
    map: 'tide_pearl',
    frames: 1,
    size: 0.618,
    lifetime: 0.912,
    velocity: [0, 1.826, 0],
    sizeOverLifetime: pop,
    order: 3,
  }),
  ...Array.from({ length: 3 }, (_, i) =>
    part({
      id: 'note_' + i,
      phase: 'release',
      time: i * 0.118,
      size: 1.387 + i * 0.326,
      velocity: [0, 1.49, 0],
      lifetime: 0.64 - i * 0.033,
      sizeOverLifetime: out,
      color: ink(['#1eaec6', '#e4538d', '#ffab44'][i]!),
      render: paint('ring_hard', 2),
    }),
  ),
  spray({
    id: 'surge',
    phase: 'release',
    anchor: 'source',
    lifetime: 0.862,
    height: 0.712,
    count: 18,
    size: 0.179,
  }),
];
export default defineEffect({
  id: 'cast/sea_conch',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 72,
  duration: 1.64,
  phases: phases(['anticipation', 0.694], ['release', 1.013], ['dissipation', 1.64]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
