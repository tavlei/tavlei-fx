// Two fresh leaves and a red bud climb a pale stem.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('green_thumb', '#3fa16c', '#ffdb81', {
    start: 0.942,
    turn: 360,
    flip: false,
    sway: 0.252,
    spin: 5,
    sparks: 9,
    reach: 1.449,
  }),
];
export default defineEffect({
  id: 'level_up/green_thumb',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 196,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
