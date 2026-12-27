// Broken plates of amber heave as six seams move across the ground.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('resin_fissure', ['#fff1b7', '#c87922', '#5b2828'], 6, 0.843, -0.132, 0.297, 0.859),
];
export default defineEffect({
  id: 'nova/resin_fissure',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 939,
  duration: 1.3,
  phases: phases(['anticipation', 0.297], ['impact', 0.736], ['dissipation', 1.3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
