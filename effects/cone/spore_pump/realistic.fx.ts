// Undulating curtains of purple gas shed a spray of poisonous bubbles.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('spore_pump', 1.82, ['#e0e089', '#c46dfa', '#573279'], {
    core: 'smoke',
    detail: 'poison_bubble',
    angle: 18,
    lift: 0.674,
    life: 1.218,
    gravity: 0.616,
    lanes: 6,
    width: 1.139,
    particle: 0.283,
    shape: 'rise',
  }),
];
export default defineEffect({
  id: 'cone/spore_pump',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 711,
  duration: 1.82,
  phases: phases(['loop', 1.82]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
