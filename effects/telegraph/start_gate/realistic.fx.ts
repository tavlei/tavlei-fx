// Two long uprights connect to a crossbar opposite a small trigger plate.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('start_gate', 3.513, 1.506, '#571543', '#ec3670', '#ffda89', 19, 'spark'),
];
export default defineEffect({
  id: 'telegraph/start_gate',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.446,
  phases: phases(['telegraph', 1.506], ['impact', 1.887], ['dissipation', 2.446]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
