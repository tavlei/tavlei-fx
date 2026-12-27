// Quarter turns advance across a segmented ring as time stutters.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('clock_skip', ['#ecffff', '#16d1c6', '#195872'], 12, 0.13, -0.37, 0.297, 1.261),
];
export default defineEffect({
  id: 'nova/clock_skip',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 929,
  duration: 1.702,
  phases: phases(['anticipation', 0.297], ['impact', 0.736], ['dissipation', 1.702]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
