// A crooked electric fork burns away in three short branching bolts.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('spark_jack', '#5938f7', '#ffffc1', 0.672, [92, 98, 218, 233, 333, 344], 0.126),
];
export default defineEffect({
  id: 'impact/spark_jack',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 920,
  duration: 0.948,
  phases: phases(['impact', 0.369], ['dissipation', 0.948]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
