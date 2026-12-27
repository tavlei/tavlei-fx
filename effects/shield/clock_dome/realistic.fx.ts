// A stepped clock face with two rigid hands absorbs a hit like a brass bell.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('clock_dome', 'comet_tail', 2.85, 25, 7, '#bb5c2b', '#76f5de', -64, 20)];
export default defineEffect({
  id: 'shield/clock_dome',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1387,
  duration: 2.85,
  phases: phases(['loop', 2.85], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
