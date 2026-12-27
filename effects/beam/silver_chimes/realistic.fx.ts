// Descending silver chimes send a diminishing ripple back down a wire.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#456be8', '#edfff8', 26, 0.415, -1, (t, a, s) => [
    2 * t,
    (0.614 * (1 - t) + 0.07) * s * Math.sin(a * 4),
    s * 0.114 * Math.sin(2 * a),
  ]),
];
export default defineEffect({
  id: 'beam/silver_chimes',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1508,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
