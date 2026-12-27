// An admiral’s anchor holds a luminous crosspiece between two silver flukes.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('tide_captain', '#50afff', '#a9fffa', {
    start: 0.942,
    turn: 360,
    flip: false,
    sway: -0.126,
    spin: 5,
    sparks: 9,
    reach: 1.513,
  }),
];
export default defineEffect({
  id: 'level_up/tide_captain',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 172,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
