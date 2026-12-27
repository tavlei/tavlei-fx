// Three fletched arrows rise from a banded velvet quiver.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('lunar_quiver', 'moons', 2.75, 17, -27, 0.182, 0.024, '#6a2ebd', '#e99bff'),
];
export default defineEffect({
  id: 'loot_beam/lunar_quiver',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1339,
  duration: 2.75,
  phases: phases(['loop', 2.75]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
