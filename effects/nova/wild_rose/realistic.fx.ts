// Five rose petals open over an inner star of new leaves.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('wild_rose', ['#fff7b3', '#f46471', '#963644'], 10, 0.662, 0.426, 0.251, 1.127),
];
export default defineEffect({
  id: 'nova/wild_rose',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 943,
  duration: 1.522,
  phases: phases(['anticipation', 0.251], ['impact', 0.69], ['dissipation', 1.522]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
