// A brass diving helmet surfaces in a spray of luminous bubbles.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('deep_diver', ['#d8fff2', '#169dc6', '#265586'], 1.254, 11, 0.372, 1.588, 0.607),
];
export default defineEffect({
  id: 'spawn/deep_diver',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 626,
  duration: 2.625,
  phases: phases(['anticipation', 0.607], ['impact', 1.625], ['linger', 1.861], ['dissipation', 2.625]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
