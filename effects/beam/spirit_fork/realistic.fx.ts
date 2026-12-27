// A forked channel reassembles first at the midpoint then at the target.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#ea9611', '#fff479', 18, 0.459, 1, (t, a, s) => [
    2 * t,
    s * 0.47 * Math.sin(a),
    s * 0.27 * Math.sin(2 * a),
  ]),
];
export default defineEffect({
  id: 'beam/spirit_fork',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1495,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
