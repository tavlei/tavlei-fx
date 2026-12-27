// A serpentine ridge follows the spine of a flexible pointed shield.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('snake_guard', 'brass_gong', 3.15, 13, 9, '#248741', '#edfc6d', -50, 22)];
export default defineEffect({
  id: 'shield/snake_guard',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1389,
  duration: 3.15,
  phases: phases(['loop', 3.15], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
