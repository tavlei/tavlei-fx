// Four orbiting wells drag the outer membrane into intersecting arcs.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('gravity_wells', ['#dae5ff', '#875cea', '#3b196e'], 8, 0.27, 0.51, 0.389, 1.06),
];
export default defineEffect({
  id: 'nova/gravity_wells',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 926,
  duration: 1.593,
  phases: phases(['anticipation', 0.389], ['impact', 0.828], ['dissipation', 1.593]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
  rigView: 'elevated',
});
