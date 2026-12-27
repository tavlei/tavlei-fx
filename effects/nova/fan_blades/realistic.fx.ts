// Five curling sail tips shed two smaller waves each.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('fan_blades', ['#f8ffff', '#71dcc4', '#2c7f99'], 10, 0.44, 0.991, 0.343, 0.926, 0.87),
];
export default defineEffect({
  id: 'nova/fan_blades',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 940,
  duration: 1.413,
  phases: phases(['anticipation', 0.343], ['impact', 0.782], ['dissipation', 1.413]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
