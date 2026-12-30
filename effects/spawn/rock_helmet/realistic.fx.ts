// Stone chips lock into the crest of a heavy helmet.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('rock_helmet', ['#fff6c4', '#bd8042', '#563641'], 1.502, 8, -0.186, 1.354, 0.496),
];
export default defineEffect({
  id: 'spawn/rock_helmet',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 623,
  duration: 2.762,
  phases: phases(['anticipation', 0.496], ['impact', 1.716], ['linger', 1.998], ['dissipation', 2.762]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
