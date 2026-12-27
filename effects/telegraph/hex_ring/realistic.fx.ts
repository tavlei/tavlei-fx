// Six detached walls form a hexagon with breaks at the corners.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('hex_ring', 3.513, 2.29, '#391862', '#af59fa', '#fcd9fe', 24, 'shard')];
export default defineEffect({
  id: 'telegraph/hex_ring',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3.23,
  phases: phases(['telegraph', 2.29], ['impact', 2.671], ['dissipation', 3.23]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
