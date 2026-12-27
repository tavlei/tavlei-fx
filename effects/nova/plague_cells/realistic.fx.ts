// Fat spore cells bud outward in a double row of vesicles.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('plague_cells', ['#f4ffad', '#87de26', '#2c6c48'], 11, 0.59, -0.331, 0.389, 1.194),
];
export default defineEffect({
  id: 'nova/plague_cells',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 936,
  duration: 1.727,
  phases: phases(['anticipation', 0.389], ['impact', 0.828], ['dissipation', 1.727]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
