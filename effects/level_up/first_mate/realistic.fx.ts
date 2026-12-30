// Two crossed oars and a tiny blue sail form a regatta badge.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('first_mate', '#50afff', '#a9fffa', {
    start: 0.902,
    turn: -360,
    flip: false,
    sway: -0.189,
    spin: -2,
    sparks: 14,
    reach: 1.641,
  }),
];
export default defineEffect({
  id: 'level_up/first_mate',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 189,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
