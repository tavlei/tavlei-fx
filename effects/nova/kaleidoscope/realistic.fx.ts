// An alternating lattice of magenta and violet arcs rolls into a bright outer seam.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('kaleidoscope', ['#ffedff', '#d85de9', '#782e9a'], 12, 0.39, -0.411, 0.297, 1.194),
];
export default defineEffect({
  id: 'nova/kaleidoscope',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 944,
  duration: 1.635,
  phases: phases(['anticipation', 0.297], ['impact', 0.736], ['dissipation', 1.635]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
