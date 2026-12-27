// Dense drops of magenta paint follow a sweeping stream into a wide splatter.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('paint_spray', 2.21, ['#ffe3ee', '#f542b7', '#5a2272'], {
    core: 'spray',
    detail: 'current_paint',
    angle: 22,
    lift: 1.187,
    life: 0.924,
    gravity: 3.237,
    lanes: 7,
    width: 0.974,
    particle: 0.384,
    shape: 'fall',
  }),
];
export default defineEffect({
  id: 'cone/paint_spray',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 721,
  duration: 2.21,
  phases: phases(['loop', 2.21]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
