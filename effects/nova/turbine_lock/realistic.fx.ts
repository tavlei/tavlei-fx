// Rotary gate vanes lock a square hub into an interrupted belt.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('turbine_lock', ['#cbfff4', '#13d4aa', '#287280'], 8, 0.29, -0.754, 0.435, 1.06),
];
export default defineEffect({
  id: 'nova/turbine_lock',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 942,
  duration: 1.639,
  phases: phases(['anticipation', 0.435], ['impact', 0.874], ['dissipation', 1.639]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
