// A slack coil tightens around a fine flame thread.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#f23514', '#ffc232', 29, 0.503, 1, (t, a, s) => [
    2 * t + 0.171 * Math.sin(3 * a),
    (0.271 + 0.113 * s) * Math.sin(3 * a + 1.47) * Math.sin(a / 2),
    s * 0.312 * Math.sin(3 * a),
  ]),
];
export default defineEffect({
  id: 'beam/ember_spring',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1503,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
