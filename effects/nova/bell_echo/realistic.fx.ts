// Three rippled echoes overtake one another in a twelve-beat pulse.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('bell_echo', ['#fff7c3', '#f99748', '#942f40'], 12, 0.096, 0.07, 0.435, 0.926),
];
export default defineEffect({
  id: 'nova/bell_echo',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 932,
  duration: 1.505,
  phases: phases(['anticipation', 0.435], ['impact', 0.874], ['dissipation', 1.505]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
  rigView: 'elevated',
});
