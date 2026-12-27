// A jagged corridor snakes through four angular turns.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('sawtooth', 3.513, 1.573, '#72431c', '#df8f35', '#fee9aa', 21, 'haze')];
export default defineEffect({
  id: 'telegraph/sawtooth',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.513,
  phases: phases(['telegraph', 1.573], ['impact', 1.954], ['dissipation', 2.513]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
