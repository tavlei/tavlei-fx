// A narrow stem and broad two-handled bowl support a golden wishing star.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('star_chalice', 'astral', 2.75, 9, 41, 0.199, 0.102, '#6a2ebd', '#e99bff'),
];
export default defineEffect({
  id: 'loot_beam/star_chalice',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1346,
  duration: 2.75,
  phases: phases(['loop', 2.75]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
