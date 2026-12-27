// Two long parallel tracks fill in one direction.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('rail_pair', 3.513, 1.25, '#412d8e', '#7064ff', '#ead9ff', 18, 'spark')];
export default defineEffect({
  id: 'telegraph/rail_pair',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.19,
  phases: phases(['telegraph', 1.25], ['impact', 1.631], ['dissipation', 2.19]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  rigView: 'elevated',
});
