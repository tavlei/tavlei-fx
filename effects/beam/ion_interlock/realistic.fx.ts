// Two jagged traces interlock in an alternating pattern of blue sparks.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#2251ee', '#7dffff', 14, 0.547, 1, (t, a, s) => [
    2 * t,
    s * (Math.round(t * 14) % 2 ? 0.231 : -0.14),
    s * 0.223 * Math.cos(a * 3),
  ]),
];
export default defineEffect({
  id: 'beam/ion_interlock',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1497,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
