// A brimmed scarlet hat frames two white enamel eyes.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('canyon_outlaw', '#f36734', '#ffd275', {
    start: 1.062,
    turn: -360,
    flip: false,
    sway: 0.063,
    spin: 5,
    sparks: 18,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/canyon_outlaw',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 193,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
