// A russet plume carries a fan of falling leaves through the air.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('maple_breath', 1.56, ['#fffec7', '#fa781c', '#7d371f'], {
    core: 'silk',
    detail: 'season_maple',
    angle: 23,
    lift: 0.66,
    life: 1.109,
    gravity: 2.41,
    lanes: 6,
    width: 0.748,
    particle: 0.363,
    shape: 'fan',
  }),
];
export default defineEffect({
  id: 'cone/maple_breath',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 709,
  duration: 1.56,
  phases: phases(['loop', 1.56]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
