// A red arrow crosses the enamel centre of a target.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('archer_guild', '#3fa16c', '#ffdb81', {
    start: 0.902,
    turn: -360,
    flip: true,
    sway: -0.189,
    spin: -2,
    sparks: 8,
    reach: 1.449,
  }),
];
export default defineEffect({
  id: 'level_up/archer_guild',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 171,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
