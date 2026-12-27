// A sweeping golden eagle drops from the high shoulders of a kite shield.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('eagle_kite', 'hammer_echo', 2.85, -13, 8, '#c9301b', '#ffe083', -15, 19)];
export default defineEffect({
  id: 'shield/eagle_kite',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1394,
  duration: 2.85,
  phases: phases(['loop', 2.85], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
