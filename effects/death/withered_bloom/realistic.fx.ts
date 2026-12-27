// Bent leaves and a seed head peel away from the stem of a wilting flower.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('withered_bloom', ['#fff1a8', '#a2ba36', '#6c5021'], 1.192, 14, 0.372, 1.354, 0),
];
export default defineEffect({
  id: 'death/withered_bloom',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 611,
  duration: 1.561,
  phases: phases(['impact', 0.471], ['linger', 1.192], ['dissipation', 1.561]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
