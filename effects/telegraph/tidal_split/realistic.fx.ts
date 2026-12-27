// A pair of rolling water walls advance in parallel.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('tidal_split', 3.513, 1.666, '#163c6b', '#2493f4', '#8df3ff', 20, 'spark'),
];
export default defineEffect({
  id: 'telegraph/tidal_split',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.606,
  phases: phases(['telegraph', 1.666], ['impact', 2.047], ['dissipation', 2.606]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
