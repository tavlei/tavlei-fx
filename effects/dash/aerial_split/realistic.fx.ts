// A radiant split at the apex leaves paired fuchsia glints on landing.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['ready', 'stride', 'split', 'scissor', 'land'], 0.905, '#dc5da3', '#ffe9ff', 'wake', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/aerial_split',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 134,
  duration: 1.962,
  phases: phases(['anticipation', 0.191], ['travel', 1.096], ['impact', 1.311], ['dissipation', 1.962]),
  motion: { kind: 'arc', height: 0.71 },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
