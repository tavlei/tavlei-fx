// A diagonal wave advances across the dark squares of a five by five board.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('checkerboard', 3.513, 1.96, '#571543', '#ec3670', '#ffda89', 22, 'spark'),
];
export default defineEffect({
  id: 'telegraph/checkerboard',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.9,
  phases: phases(['telegraph', 1.96], ['impact', 2.341], ['dissipation', 2.9]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
