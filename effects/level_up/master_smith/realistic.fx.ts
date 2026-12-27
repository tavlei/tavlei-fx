// The turquoise hammer of the smiths is set at a diagonal over two rivets.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('master_smith', '#d57743', '#8cfdff', {
    start: 1.062,
    turn: -360,
    flip: true,
    sway: 0.063,
    spin: 5,
    sparks: 12,
    reach: 1.385,
  }),
];
export default defineEffect({
  id: 'level_up/master_smith',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 175,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
