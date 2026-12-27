// A pierced half mask splits into upward drifting porcelain flecks.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('fractured_mask', ['#efd8ff', '#8c63b5', '#422769'], 1.378, 8, -0.465, 1.588, 0),
];
export default defineEffect({
  id: 'death/fractured_mask',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 614,
  duration: 1.747,
  phases: phases(['impact', 0.471], ['linger', 1.378], ['dissipation', 1.747]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
