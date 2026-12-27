// A pair of spinning wave crests close on a widening eye.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('tidal_eye', ['#eeffff', '#2397eb', '#253b91'], 10, 0.25, -0.63, 0.297, 0.926),
];
export default defineEffect({
  id: 'nova/tidal_eye',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 924,
  duration: 1.367,
  phases: phases(['anticipation', 0.297], ['impact', 0.736], ['dissipation', 1.367]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
