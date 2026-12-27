// A long rune hammer with crystal pins and a wrapped haft.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('rune_hammer', 'cogs', 3.05, 9, -48, 0.131, 0.102, '#6a2ebd', '#e99bff'),
];
export default defineEffect({
  id: 'loot_beam/rune_hammer',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1342,
  duration: 3.05,
  phases: phases(['loop', 3.05]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
