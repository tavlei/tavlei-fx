// A widening field of splinters blossoms in alternating layers of teal and violet.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('mirror_shards', 1.82, ['#ffdeff', '#37dedb', '#5b479d'], {
    core: 'silk',
    detail: 'season_crystal',
    angle: 22,
    lift: 0.724,
    life: 0.991,
    gravity: 1.97,
    lanes: 7,
    width: 0.702,
    particle: 0.31,
    shape: 'fan',
    payload: 'frost_clump',
  }),
];
export default defineEffect({
  id: 'cone/mirror_shards',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 718,
  duration: 1.82,
  phases: phases(['loop', 1.82]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
