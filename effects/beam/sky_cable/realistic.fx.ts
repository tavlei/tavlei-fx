// Two silver suspended lines sag under the charge and snap bright at the endpoints.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#2251ee', '#7dffff', 15, 0.415, 1, (t, a, s) => [
    2 * t,
    -(0.373 + 0.132 * s) * Math.sin(a / 2),
    s * 0.271 * Math.sin(a / 2),
  ]),
];
export default defineEffect({
  id: 'beam/sky_cable',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1494,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
