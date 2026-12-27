// A compressed bubble bursts into a broad scalloped wake with a second crest.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('steam_pop', '#1381dd', '#a6fff6', 0.893, [14, 32, 57, 91, 122, 143, 162], 0.323),
];
export default defineEffect({
  id: 'impact/steam_pop',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 928,
  duration: 1.169,
  phases: phases(['impact', 0.369], ['dissipation', 1.169]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
