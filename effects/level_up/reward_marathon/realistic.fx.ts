// A runner’s golden boot leaves a row of silver speed marks.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('reward_marathon', '#f36734', '#ffd275', {
    start: 0.862,
    turn: 360,
    flip: false,
    sway: -0.063,
    spin: -9,
    sparks: 7,
    reach: 1.513,
  }),
];
export default defineEffect({
  id: 'level_up/reward_marathon',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 182,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
