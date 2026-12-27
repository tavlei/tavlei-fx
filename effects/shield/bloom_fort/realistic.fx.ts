// A rose of five overlapping petals brightens at the first strike.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('bloom_fort', 'acid_spit', 3.3, -17, 4, '#c9301b', '#ffe083', -43, 23)];
export default defineEffect({
  id: 'shield/bloom_fort',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1390,
  duration: 3.3,
  phases: phases(['loop', 3.3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
