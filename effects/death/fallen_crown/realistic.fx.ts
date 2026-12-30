// Four jewels break free from a fallen crown above a fading gold ring.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('fallen_crown', ['#fffbce', '#ebaf11', '#a95414'], 1.378, 10, 0.558, 1.51, 0),
];
export default defineEffect({
  id: 'death/fallen_crown',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 607,
  duration: 1.747,
  phases: phases(['impact', 0.471], ['linger', 1.378], ['dissipation', 1.747]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
