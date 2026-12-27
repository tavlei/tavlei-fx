// Hairline cracks heat a spinning boulder from inside. The casing splits, ejecting large chunks before a ragged ring of flame.
import { cel, implode } from '../../../spec/src/cels';
import { slag, blast, plume } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, phases, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.611, 0],
    cel({
      id: 'bomb',
      phase: 'anticipation',
      anchor: 'target',
      map: 'forge_rock',
      frames: 24,
      size: 1.18,
      lifetime: 0.394,
      sizeOverLifetime: [
        [0, 0.433],
        [0.342, 0.892],
        [0.618, 0.693],
        [1, 1.166],
      ],
    }),
  ),
  ...at([0, 0.607, 0], blast({ id: 'burster', phase: 'impact', size: 3.046, lifetime: 0.794 })),
  ...at(
    [0, 0.474, 0],
    cel({
      id: 'shale',
      phase: 'impact',
      map: 'forge_rock',
      frames: 24,
      cycles: 2,
      size: [0.269, 0.614],
      shape: sphere(0.195),
      speed: [0.792, 1.634],
      velocity: [0, 2.61, 0],
      gravity: 7.316,
      collision: bounce,
      count: 17,
      lifetime: [0.781, 1.306],
      sizeOverLifetime: implode,
      order: 3,
    }),
  ),
  slag({ id: 'slag', phase: 'impact', size: 0.187, lifetime: 1.028, count: 35 }),
  plume({ id: 'smudge', phase: 'linger', size: 1.621, lifetime: 1.241, up: 0.961, rate: 9.34, count: 6 }),
];
export default defineEffect({
  id: 'explosion/magma_bomb',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 2.186,
  phases: phases(['anticipation', 0.407], ['impact', 0.771], ['linger', 1.33], ['dissipation', 2.186]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
