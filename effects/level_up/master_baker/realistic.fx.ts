// A scored loaf rises above a warm wheat stalk.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('master_baker', '#f36734', '#ffd275', {
    start: 0.942,
    turn: 360,
    flip: false,
    sway: 0.063,
    spin: 5,
    sparks: 9,
    reach: 1.641,
  }),
];
export default defineEffect({
  id: 'level_up/master_baker',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 184,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
