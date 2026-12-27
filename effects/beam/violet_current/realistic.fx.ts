// Two rising violet swells make an asymmetric infinity sign.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#9322dc', '#ffa7fc', 26, 0.327, 1, (t, a, s) => [
    2 * t + 0.146 * Math.sin(2 * a),
    s * 0.493 * Math.sin(a) + 0.083 * Math.cos(a * 4),
    0.524 * Math.sin(a * 0.5),
  ]),
];
export default defineEffect({
  id: 'beam/violet_current',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1513,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
