// A spotted mushroom grows on a short spray of grass.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('mushroom_circle_in', ['#fff5c9', '#ef7335', '#933447'], 1.192, 12, -0.651, 1.432, 0.533),
];
export default defineEffect({
  id: 'spawn/mushroom_circle_in',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 618,
  duration: 2.489,
  phases: phases(['anticipation', 0.533], ['impact', 1.501], ['linger', 1.725], ['dissipation', 2.489]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
