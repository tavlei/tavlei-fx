// An angular lightning flash joins two copper storm clouds.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('storm_rider', '#50afff', '#a9fffa', {
    start: 0.982,
    turn: -360,
    flip: true,
    sway: -0.252,
    spin: -9,
    sparks: 16,
    reach: 1.641,
  }),
];
export default defineEffect({
  id: 'level_up/storm_rider',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 179,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
