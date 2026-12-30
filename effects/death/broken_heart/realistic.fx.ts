// A cleft heart pulls apart above a fan of falling red sparks.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('broken_heart', ['#ffe3cf', '#ef3958', '#912540'], 1.316, 9, -0.093, 1.432, 0),
];
export default defineEffect({
  id: 'death/broken_heart',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 606,
  duration: 1.685,
  phases: phases(['impact', 0.471], ['linger', 1.316], ['dissipation', 1.685]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
