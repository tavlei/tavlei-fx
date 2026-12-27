// Six mirrored facets grow from a frozen spine and meet at the far end.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#1883ed', '#d5fffb', 24, 0.459, -1, (t, a, s) => [
    2 * t,
    s * 0.489 * Math.abs(Math.sin(3 * a)) * Math.sin(a / 2),
    0.121 * Math.cos(a * 6),
  ]),
];
export default defineEffect({
  id: 'beam/ice_spindle',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1502,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
