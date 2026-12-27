// Three closing crescents cast outward-facing violet hooks.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('moon_sickle', ['#f5dfff', '#b851e9', '#471f84'], 9, 0.39, 0.583, 0.343, 1.127),
];
export default defineEffect({
  id: 'nova/moon_sickle',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 935,
  duration: 1.614,
  phases: phases(['anticipation', 0.343], ['impact', 0.782], ['dissipation', 1.614]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
