// A ripple travels along a lower current and meets a wave from above.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#175be2', '#b7ffff', 29, 0.415, 1, (t, a, s) => [
    2 * t,
    s * 0.256 * Math.sin(2.5 * a) + 0.312 * Math.sin(a),
    s * 0.19 * Math.sin(a),
  ]),
];
export default defineEffect({
  id: 'beam/tidal_string',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1501,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
