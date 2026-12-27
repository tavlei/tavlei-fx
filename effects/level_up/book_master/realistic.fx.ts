// Two engraved pages frame an enamel bookmark.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('book_master', '#d57743', '#8cfdff', {
    start: 0.902,
    turn: -360,
    flip: true,
    sway: 0,
    spin: -2,
    sparks: 8,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/book_master',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 183,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
