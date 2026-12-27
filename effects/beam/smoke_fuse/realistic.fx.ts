// A burnt orange fuse climbs over three uneven pressure ridges.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#b86031', '#ffd684', 18, 0.503, 1, (t, a, s) => [
    2 * t,
    0.411 * Math.abs(Math.sin(1.5 * a)) + 0.08 * s,
    0.196 * s * Math.cos(2 * a),
  ]),
];
export default defineEffect({
  id: 'beam/smoke_fuse',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1510,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
