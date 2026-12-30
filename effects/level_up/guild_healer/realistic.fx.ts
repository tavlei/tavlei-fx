// A vermilion healing cross rises through the centre of a white bandage.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('guild_healer', '#3fa16c', '#ffdb81', {
    start: 0.982,
    turn: -360,
    flip: false,
    sway: -0.063,
    spin: -9,
    sparks: 10,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/guild_healer',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 173,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
