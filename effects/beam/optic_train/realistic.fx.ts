// Alternating lengths of lit conduit are offset by the return wire.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#2251ee', '#7dffff', 23, 0.591, 1, (t, a, s) => [
    2 * t,
    s * (Math.round(t * 23) % 4 < 2 ? 0.076 : 0.373),
    0.114 * s * (Math.round(t * 23) % 3),
  ]),
];
export default defineEffect({
  id: 'beam/optic_train',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1512,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
