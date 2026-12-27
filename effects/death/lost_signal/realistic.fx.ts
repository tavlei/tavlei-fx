// A tiny receiver loses two last radio pulses before its display goes dark.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('lost_signal', ['#d4fbfe', '#36bce2', '#294983'], 1.502, 12, 0.465, 1.198, 0),
];
export default defineEffect({
  id: 'death/lost_signal',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 609,
  duration: 1.871,
  phases: phases(['impact', 0.471], ['linger', 1.502], ['dissipation', 1.871]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
