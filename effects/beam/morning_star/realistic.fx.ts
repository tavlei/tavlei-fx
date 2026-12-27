// Two loops spiral towards a hanging sun and drop to the target.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#ea9611', '#fff479', 29, 0.459, 1, (t, a, s) => [
    2 * t + 0.246 * Math.sin(2 * a),
    (0.615 + 0.314 * s * Math.sin(3 * a)) * Math.sin(a / 2),
    s * 0.326 * Math.cos(2 * a) * Math.sin(a * 0.5),
  ]),
];
export default defineEffect({
  id: 'beam/morning_star',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1516,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
