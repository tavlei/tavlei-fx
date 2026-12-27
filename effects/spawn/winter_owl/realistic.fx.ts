// A round owl leaves a fan of frost on the ground.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('winter_owl', ['#e3fffb', '#77b9ff', '#3042a6'], 1.44, 7, 0.558, 1.276, 0.459),
];
export default defineEffect({
  id: 'spawn/winter_owl',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 622,
  duration: 2.663,
  phases: phases(['anticipation', 0.459], ['impact', 1.628], ['linger', 1.899], ['dissipation', 2.663]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
