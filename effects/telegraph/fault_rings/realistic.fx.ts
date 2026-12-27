// A pair of intersecting fault rings leaves two safe islands.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('fault_rings', 3.513, 1.611, '#601312', '#ff5e21', '#fee991', 20, 'shard'),
];
export default defineEffect({
  id: 'telegraph/fault_rings',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.551,
  phases: phases(['telegraph', 1.611], ['impact', 1.992], ['dissipation', 2.551]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
