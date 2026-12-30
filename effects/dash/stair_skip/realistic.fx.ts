// A quick leading knee and trailing toe trade places beneath a neon heel trail.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['drive', 'toe', 'bound', 'toe', 'drive', 'stride', 'land'], 0.947, '#37bba7', '#e9ffd8', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/stair_skip',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 135,
  duration: 2.035,
  phases: phases(['anticipation', 0.222], ['travel', 1.169], ['impact', 1.384], ['dissipation', 2.035]),
  motion: { kind: 'arc', height: 0.466 },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
