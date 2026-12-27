// A green cradle tapers to a point under the arched cover of a leaf.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#0baa56', '#d9ff54', 26, 0.371, 1, (t, a, s) => [
    2 * t,
    0.43 * s * Math.sin(a * 0.5) + 0.149 * Math.sin(a * 3),
    s * 0.241 * Math.sin(a / 2),
  ]),
];
export default defineEffect({
  id: 'beam/vine_cradle',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1507,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
