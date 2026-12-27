// Two opposed sectors grow out from a small central refuge.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('twin_fans', 3.513, 1.29, '#126462', '#2cd4ae', '#ebf59e', 17, 'haze')];
export default defineEffect({
  id: 'telegraph/twin_fans',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.23,
  phases: phases(['telegraph', 1.29], ['impact', 1.671], ['dissipation', 2.23]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
