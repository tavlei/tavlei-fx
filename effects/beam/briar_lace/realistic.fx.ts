// Five hooked sprouts bridge a thin thorn branch.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#0baa56', '#d9ff54', 30, 0.547, 1, (t, a, s) => [
    2 * t - 0.044 * Math.sin(a * 5),
    s * 0.267 * (1 - Math.cos(5 * a)) * 0.71 + 0.123 * Math.sin(a),
    s * 0.112 * Math.sin(5 * a),
  ]),
];
export default defineEffect({
  id: 'beam/briar_lace',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1504,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
