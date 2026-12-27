// A row of paired capacitors lines a tight rail of electricity.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#f19f18', '#fffff1', 21, 0.327, 1, (t, a, s) => [
    2 * t,
    0.067 * s * (Math.round(t * 21) % 3 === 0 ? 4 : 1),
    0.05 * Math.cos(a * 3),
  ]),
];
export default defineEffect({
  id: 'beam/charged_rail',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1492,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
