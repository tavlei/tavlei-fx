// A sharp crimson pulse races back from the target.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#e0114b', '#ffd184', 30, 0.327, -1, (t, a, s) => [
    2 * t,
    (0.197 + 0.18 * s) * Math.sin(4.5 * a) * Math.exp(-17 * (t - 0.5) ** 2) + 0.084 * s,
    0.189 * s * Math.sin(a),
  ]),
];
export default defineEffect({
  id: 'beam/red_heartline',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1506,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
