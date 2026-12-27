// Two rising moons frame a small four-pointed star.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('new_moon', ['#e3e5ff', '#8861ea', '#422574'], 1.13, 9, 0.465, 1.432, 0.533),
];
export default defineEffect({
  id: 'spawn/new_moon',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 624,
  duration: 2.427,
  phases: phases(['anticipation', 0.533], ['impact', 1.451], ['linger', 1.663], ['dissipation', 2.427]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
