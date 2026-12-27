// A circular saw throws eight metal teeth outward from an iron hoop.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('iron_maw', ['#ecf8ff', '#96b2c7', '#31425a'], 8, 0.31, 0.53, 0.389, 0.859),
];
export default defineEffect({
  id: 'nova/iron_maw',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 931,
  duration: 1.392,
  phases: phases(['anticipation', 0.389], ['impact', 0.828], ['dissipation', 1.392]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
