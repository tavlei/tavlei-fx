// Yellow pollen drifts from the tips of widening radial petals.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('pollen_jet', 2.34, ['#ffffb2', '#dfd035', '#757d1e'], {
    core: 'spray',
    detail: 'sky_petal',
    angle: 25,
    lift: 0.434,
    life: 1.113,
    gravity: 1.075,
    lanes: 10,
    width: 0.853,
    particle: 0.188,
    shape: 'fan',
  }),
];
export default defineEffect({
  id: 'cone/pollen_jet',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 715,
  duration: 2.34,
  phases: phases(['loop', 2.34]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
