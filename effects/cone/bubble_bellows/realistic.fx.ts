// An expanding train of rainbow bubbles climbs over a turquoise bed of foam.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('bubble_bellows', 1.95, ['#efffff', '#4ad5fa', '#2860b5'], {
    core: 'spray',
    detail: 'season_pearl',
    angle: 13,
    lift: 0.489,
    life: 1.327,
    gravity: -1.252,
    lanes: 8,
    width: 1.126,
    particle: 0.392,
    shape: 'rise',
  }),
];
export default defineEffect({
  id: 'cone/bubble_bellows',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 705,
  duration: 1.95,
  phases: phases(['loop', 1.95]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
