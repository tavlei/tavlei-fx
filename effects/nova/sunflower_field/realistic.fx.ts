// A tight honeycomb of seeds opens into sixteen light-tipped petals.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('sunflower_field', ['#fffa8d', '#abc52c', '#4e6b29'], 16, 0.39, 0.11, 0.343, 0.993),
];
export default defineEffect({
  id: 'nova/sunflower_field',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 925,
  duration: 1.48,
  phases: phases(['anticipation', 0.343], ['impact', 0.782], ['dissipation', 1.48]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
