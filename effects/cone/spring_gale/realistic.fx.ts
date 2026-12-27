// Green tendrils braid around tumbling fresh leaves and pink buds.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('spring_gale', 2.34, ['#ffefcc', '#57d373', '#285781'], {
    core: 'silk',
    detail: 'season_maple',
    angle: 12,
    lift: 0.421,
    life: 1.22,
    gravity: -0.468,
    lanes: 5,
    width: 0.706,
    particle: 0.27,
    shape: 'drill',
    payload: 'shot_seed',
  }),
];
export default defineEffect({
  id: 'cone/spring_gale',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 708,
  duration: 2.34,
  phases: phases(['loop', 2.34]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
