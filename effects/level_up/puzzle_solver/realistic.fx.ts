// A golden puzzle tab fits into a field of indigo tiles.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('puzzle_solver', '#ac76e0', '#ffdf92', {
    start: 1.062,
    turn: -360,
    flip: true,
    sway: 0.252,
    spin: 5,
    sparks: 12,
    reach: 1.513,
  }),
];
export default defineEffect({
  id: 'level_up/puzzle_solver',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 187,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
