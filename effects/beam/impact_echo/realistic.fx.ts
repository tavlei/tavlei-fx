// A shadow trace answers the angular golden shock a moment later.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#f19f18', '#fffff1', 18, 0.415, 1, (t, a, s) => [
    2 * t,
    (0.461 * Math.sin(a * 3.5) + 0.164 * s) * Math.sin(a * 0.5),
    s * 0.2 * Math.cos(3 * a),
  ]),
];
export default defineEffect({
  id: 'beam/impact_echo',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1515,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
