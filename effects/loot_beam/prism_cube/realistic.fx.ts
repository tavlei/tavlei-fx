// An open cube traps a cut prism behind riveted edges.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('prism_cube', 'prism', 2.65, 17, 41, 0.148, 0.024, '#1874d3', '#a8ffff'),
];
export default defineEffect({
  id: 'loot_beam/prism_cube',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1331,
  duration: 2.65,
  phases: phases(['loop', 2.65]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
