// Twin silver swords cross beneath a golden guard.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('knight_order', '#f36734', '#ffd275', {
    start: 0.862,
    turn: 360,
    flip: false,
    sway: -0.252,
    spin: -9,
    sparks: 7,
    reach: 1.385,
  }),
];
export default defineEffect({
  id: 'level_up/knight_order',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 170,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
