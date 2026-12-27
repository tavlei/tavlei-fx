// A high yellow arch spills soft drops of green acid as it comes down.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('acid_hose', 2.08, ['#ffffad', '#b2f93a', '#397c29'], {
    core: 'spray',
    detail: 'current_paint',
    angle: 8,
    lift: 2.14,
    life: 1.131,
    gravity: 5.053,
    lanes: 4,
    width: 0.586,
    particle: 0.244,
    shape: 'fall',
    payload: 'sludge_drop',
  }),
];
export default defineEffect({
  id: 'cone/acid_hose',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 706,
  duration: 2.08,
  phases: phases(['loop', 2.08]),
  motion: { kind: 'none' },
  defaultElement: 'acid',
  elements: colors('acid'),
  emitters,
});
