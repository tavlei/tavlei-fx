// A broad hexagonal shield picks up a branched ice crystal on all six arms.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('snow_warden', 'well_invert', 2.55, 17, 5, '#1874d3', '#a8ffff', -78, 18)];
export default defineEffect({
  id: 'shield/snow_warden',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1385,
  duration: 2.55,
  phases: phases(['loop', 2.55], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
