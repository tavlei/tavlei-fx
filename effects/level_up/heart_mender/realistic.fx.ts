// A gilded heartbeat runs through a ruby heart.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('heart_mender', '#f36734', '#ffd275', {
    start: 1.022,
    turn: 360,
    flip: false,
    sway: 0,
    spin: -2,
    sparks: 11,
    reach: 1.641,
  }),
];
export default defineEffect({
  id: 'level_up/heart_mender',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 174,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
