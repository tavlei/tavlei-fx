// A shrinking candle drops a bead of wax as its flame drifts up.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('burnt_candle', ['#fff4c2', '#f68428', '#8b2c21'], 1.254, 8, 0.651, 1.354, 0),
];
export default defineEffect({
  id: 'death/burnt_candle',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 605,
  duration: 1.623,
  phases: phases(['impact', 0.471], ['linger', 1.254], ['dissipation', 1.623]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
