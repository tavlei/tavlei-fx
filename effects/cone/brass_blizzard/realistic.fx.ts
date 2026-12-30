// A spread of spinning brass disks scatters a fringe of amber sparks.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('brass_blizzard', 1.82, ['#ffffc4', '#ffd13f', '#994421'], {
    core: 'thread',
    detail: 'sky_sparkle',
    angle: 23,
    lift: 1.279,
    life: 0.934,
    gravity: 3.366,
    lanes: 7,
    width: 0.721,
    particle: 0.18,
    shape: 'fan',
    payload: 'shot_coin',
  }),
];
export default defineEffect({
  id: 'cone/brass_blizzard',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 704,
  duration: 1.82,
  phases: phases(['loop', 1.82]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
