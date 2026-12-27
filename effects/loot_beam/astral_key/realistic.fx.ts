// A double-walled key carries a little sun around its bow.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('astral_key', 'astral', 2.65, 9, -27, 0.131, 0.05, '#6a2ebd', '#e99bff'),
];
export default defineEffect({
  id: 'loot_beam/astral_key',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1324,
  duration: 2.65,
  phases: phases(['loop', 2.65]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
