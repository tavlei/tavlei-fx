// An electric breach cuts a solid dark slab from corner to corner.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('rift_lock', 'tusk_snap', 2.4, -29, 6, '#1874d3', '#a8ffff', 13, 23)];
export default defineEffect({
  id: 'shield/rift_lock',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1398,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
