// The apiary badge carries a striped bee between two glass wings.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('bee_keeper', '#d57743', '#8cfdff', {
    start: 1.062,
    turn: -360,
    flip: false,
    sway: -0.126,
    spin: 5,
    sparks: 18,
    reach: 1.449,
  }),
];
export default defineEffect({
  id: 'level_up/bee_keeper',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 181,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
