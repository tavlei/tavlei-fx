// Pairs of white pearls outline a chain of flattened blue ovals.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#175be2', '#b7ffff', 24, 0.591, -1, (t, a, s) => [
    2 * t + 0.057 * Math.sin(a * 4),
    s * 0.24 * Math.sin(2 * a),
    0.224 * Math.cos(2 * a) * Math.sin(a * 0.5),
  ]),
];
export default defineEffect({
  id: 'beam/pearl_chain',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1505,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
