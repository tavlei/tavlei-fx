// An angled three-way sweep starts at the dial and runs along each hand.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('hour_hand', 3.513, 1.352, '#571543', '#ec3670', '#ffda89', 18, 'spark'),
];
export default defineEffect({
  id: 'telegraph/hour_hand',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.292,
  phases: phases(['telegraph', 1.352], ['impact', 1.733], ['dissipation', 2.292]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
