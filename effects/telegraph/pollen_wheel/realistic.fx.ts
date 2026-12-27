// Seven round mines orbit a small central fuse in a static ring.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('pollen_wheel', 3.513, 1.84, '#315a28', '#93b935', '#d9ff94', 22, 'flare'),
];
export default defineEffect({
  id: 'telegraph/pollen_wheel',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.78,
  phases: phases(['telegraph', 1.84], ['impact', 2.221], ['dissipation', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
