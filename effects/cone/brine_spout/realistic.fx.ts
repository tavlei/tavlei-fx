// A water jet collapses into foam and small tossed shells.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('brine_spout', 1.95, ['#dcffff', '#42bded', '#1e5397'], {
    core: 'spray',
    detail: 'current_suds',
    angle: 14,
    lift: 1.83,
    life: 1.206,
    gravity: 4.312,
    lanes: 6,
    width: 0.96,
    particle: 0.262,
    shape: 'fall',
    payload: 'shot_conch',
  }),
];
export default defineEffect({
  id: 'cone/brine_spout',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 712,
  duration: 1.95,
  phases: phases(['loop', 1.95]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
