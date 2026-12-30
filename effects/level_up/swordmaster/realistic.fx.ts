// A single silver sword pierces a three-rung golden chevron.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('swordmaster', '#ac76e0', '#ffdf92', {
    start: 0.862,
    turn: 360,
    flip: false,
    sway: 0.126,
    spin: -9,
    sparks: 7,
    reach: 1.641,
  }),
];
export default defineEffect({
  id: 'level_up/swordmaster',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 194,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
