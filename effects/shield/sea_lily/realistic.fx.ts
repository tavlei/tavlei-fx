// A six-lobed shell reflects the light under a string of seed pearls.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('sea_lily', 'lily_burst', 3, 17, 9, '#248741', '#edfc6d', -8, 20)];
export default defineEffect({
  id: 'shield/sea_lily',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1395,
  duration: 3,
  phases: phases(['loop', 3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
