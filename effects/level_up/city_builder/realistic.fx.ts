// Three silver towers catch the light in a blue city crest.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('city_builder', '#50afff', '#a9fffa', {
    start: 0.982,
    turn: -360,
    flip: false,
    sway: 0.126,
    spin: -9,
    sparks: 10,
    reach: 1.385,
  }),
];
export default defineEffect({
  id: 'level_up/city_builder',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 185,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
