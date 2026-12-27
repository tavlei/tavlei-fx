// Two broad air ribbons take a half turn and splay into narrow tips.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#129e9b', '#ceffda', 24, 0.547, -1, (t, a, s) => [
    2 * t,
    s * 0.413 * Math.sin(a) * Math.sin(a / 2),
    0.473 * s * Math.sin(a / 2) * Math.cos(a),
  ]),
];
export default defineEffect({
  id: 'beam/air_ribbon',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1511,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
