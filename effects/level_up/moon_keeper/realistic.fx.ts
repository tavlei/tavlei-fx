// A pale crescent curls around a gold eight-pointed guide star.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('moon_keeper', '#ac76e0', '#ffdf92', {
    start: 0.942,
    turn: 360,
    flip: false,
    sway: 0.252,
    spin: 5,
    sparks: 15,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/moon_keeper',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 178,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
