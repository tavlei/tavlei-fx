// A broad violet knot doubles back through a narrower aperture.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#6223b7', '#dc86ff', 27, 0.459, 1, (t, a, s) => [
    2 * t + 0.363 * Math.sin(a * 2),
    s * 0.531 * Math.sin(a),
    s * 0.343 * Math.cos(a * 2) * Math.sin(a / 2),
  ]),
];
export default defineEffect({
  id: 'beam/warp_loom',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1509,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
