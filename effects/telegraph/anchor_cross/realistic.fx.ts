// The warning crosses a stock and two flukes on its way to the tip.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('anchor_cross', 3.513, 1.84, '#163c6b', '#2493f4', '#8df3ff', 17, 'spark'),
];
export default defineEffect({
  id: 'telegraph/anchor_cross',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.78,
  phases: phases(['telegraph', 1.84], ['impact', 2.221], ['dissipation', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
