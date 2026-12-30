// A bright compass needle lands on north as the final star glints.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('master_navigator', '#ac76e0', '#ffdf92', {
    start: 1.022,
    turn: 360,
    flip: false,
    sway: -0.189,
    spin: -2,
    sparks: 11,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/master_navigator',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 198,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
