// A dark blue silk ribbon carries a slow, rising trail of small crescents.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('moon_dust', 1.95, ['#fffbb1', '#918afe', '#403699'], {
    core: 'silk',
    detail: 'season_moon',
    angle: 10,
    lift: 0.401,
    life: 1.38,
    gravity: -0.651,
    lanes: 5,
    width: 0.806,
    particle: 0.447,
    shape: 'rise',
  }),
];
export default defineEffect({
  id: 'cone/moon_dust',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 719,
  duration: 1.95,
  phases: phases(['loop', 1.95]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
