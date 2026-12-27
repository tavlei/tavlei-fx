// A foam border breaks into chains of air pockets behind a retreating front.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('brine_foam', ['#eefffd', '#4ae5e7', '#1458bc'], 15, 0.31, 0.396, 0.343, 1.261),
];
export default defineEffect({
  id: 'nova/brine_foam',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 945,
  duration: 1.748,
  phases: phases(['anticipation', 0.343], ['impact', 0.782], ['dissipation', 1.748]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
