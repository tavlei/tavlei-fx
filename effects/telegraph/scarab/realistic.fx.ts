// The warning runs from an oval to six projecting legs.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('scarab', 3.513, 1.51, '#72431c', '#df8f35', '#fee9aa', 16, 'shard')];
export default defineEffect({
  id: 'telegraph/scarab',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.45,
  phases: phases(['telegraph', 1.51], ['impact', 1.891], ['dissipation', 2.45]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
