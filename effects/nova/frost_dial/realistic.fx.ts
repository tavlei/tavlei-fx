// A cold faceted rim fires six barbed crystal arms and a secondary dial.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('frost_dial', ['#f1ffff', '#45c8ff', '#2046b6'], 12, 0.54, 0.035, 0.251, 1.194),
];
export default defineEffect({
  id: 'nova/frost_dial',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 928,
  duration: 1.589,
  phases: phases(['anticipation', 0.251], ['impact', 0.69], ['dissipation', 1.589]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
