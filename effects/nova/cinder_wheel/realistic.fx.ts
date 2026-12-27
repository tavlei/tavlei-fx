// Six spiralling blades throw embers from the spokes of a burning wheel.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('cinder_wheel', ['#fff7c9', '#ff531b', '#8e1738'], 12, 0.76, 1.04, 0.251, 0.993),
];
export default defineEffect({
  id: 'nova/cinder_wheel',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 933,
  duration: 1.388,
  phases: phases(['anticipation', 0.251], ['impact', 0.69], ['dissipation', 1.388]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
