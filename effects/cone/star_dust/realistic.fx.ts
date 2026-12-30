// A bright golden thread divides into three lanes of radiant stars.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('star_dust', 1.69, ['#fffab2', '#ffaa34', '#90443d'], {
    core: 'thread',
    detail: 'season_star',
    angle: 9,
    lift: 0.131,
    life: 1.241,
    gravity: 0.31,
    lanes: 3,
    width: 0.796,
    particle: 0.348,
    shape: 'fork',
  }),
];
export default defineEffect({
  id: 'cone/star_dust',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 710,
  duration: 1.69,
  phases: phases(['loop', 1.69]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
