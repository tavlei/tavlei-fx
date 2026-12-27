// Three concentric danger bands close toward the bullseye.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('bullseyes', 3.513, 1.72, '#701b1c', '#fb3749', '#fff1a6', 22, 'haze')];
export default defineEffect({
  id: 'telegraph/bullseyes',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.66,
  phases: phases(['telegraph', 1.72], ['impact', 2.101], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
