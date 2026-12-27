// A cracked bone token hangs for a breath above a burst of pale splinters.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...passage('bone_token', ['#ffffe6', '#c6b28b', '#5e4228'], 1.192, 7, 0.0, 1.276, 0)];
export default defineEffect({
  id: 'death/bone_token',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 604,
  duration: 1.561,
  phases: phases(['impact', 0.471], ['linger', 1.192], ['dissipation', 1.561]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
