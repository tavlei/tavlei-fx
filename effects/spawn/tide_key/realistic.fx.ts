// Water beads join the bow of a key as it lifts out of a ripple.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('tide_key', ['#dcfff9', '#2fbdde', '#24448c'], 1.13, 11, 0.093, 1.354, 0.496),
];
export default defineEffect({
  id: 'spawn/tide_key',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 617,
  duration: 2.39,
  phases: phases(['anticipation', 0.496], ['impact', 1.414], ['linger', 1.626], ['dissipation', 2.39]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
