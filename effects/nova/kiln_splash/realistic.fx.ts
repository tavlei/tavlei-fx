// Thick droplets jump from an irregular molten crust.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('kiln_splash', ['#fff5a5', '#f76818', '#a52712'], 13, 0.88, -0.14, 0.435, 1.127),
];
export default defineEffect({
  id: 'nova/kiln_splash',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 927,
  duration: 1.706,
  phases: phases(['anticipation', 0.435], ['impact', 0.874], ['dissipation', 1.706]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
