// A fox face peeks through an ember trail before the first step.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('spark_fox', ['#fff3b6', '#ff7126', '#963018'], 1.502, 10, -0.558, 1.276, 0.459),
];
export default defineEffect({
  id: 'spawn/spark_fox',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 616,
  duration: 2.725,
  phases: phases(['anticipation', 0.459], ['impact', 1.679], ['linger', 1.961], ['dissipation', 2.725]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
