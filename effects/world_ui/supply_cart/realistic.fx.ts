// A mine cart rolling over uneven rails with two bouncing ore chunks.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('cart', 2, '#ad7521', '#ffda92', 'step', 2.156, 0.293)];
export default defineEffect({
  id: 'world_ui/supply_cart',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 2.68,
  phases: phases(['intro', 0.2], ['loop', 2.2], ['outro', 2.68]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
