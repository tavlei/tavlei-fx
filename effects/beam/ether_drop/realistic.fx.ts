// A small reverse pulse loops around one end of a descending teardrop.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#9322dc', '#ffa7fc', 23, 0.327, -1, (t, a, s) => [
    2 * t + 0.233 * Math.sin(a),
    s * 0.76 * (1 - t) * Math.sin(a / 2),
    s * 0.179 * Math.sin(3 * a),
  ]),
];
export default defineEffect({
  id: 'beam/ether_drop',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1499,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
