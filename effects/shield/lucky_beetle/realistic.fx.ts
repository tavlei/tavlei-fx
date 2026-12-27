// A little winged scarab holds up a bright red disc.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('lucky_beetle', 'amber_sting', 2.4, 17, 7, '#248741', '#edfc6d', 62, 22)];
export default defineEffect({
  id: 'shield/lucky_beetle',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1405,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
