// A gold arch with a flatter lower rail spans the flight path.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#ea9611', '#fff479', 19, 0.371, 1, (t, a, s) => [
    2 * t,
    (0.47 + s * 0.23) * Math.sin(a / 2),
    s * 0.153 * Math.sin(2 * a),
  ]),
];
export default defineEffect({
  id: 'beam/star_bridge',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1500,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
