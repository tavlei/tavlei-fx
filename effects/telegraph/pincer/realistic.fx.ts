// Diagonal lanes close around two flanking hazards.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('pincer', 3.513, 1.374, '#421538', '#f63869', '#ffd6c9', 16, 'spark')];
export default defineEffect({
  id: 'telegraph/pincer',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.314,
  phases: phases(['telegraph', 1.374], ['impact', 1.755], ['dissipation', 2.314]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
