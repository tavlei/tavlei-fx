// A jagged crimson disk sheds twenty drops along long radial cracks.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('blood_sun', ['#ffdcaa', '#ef3027', '#88142c'], 10, 0.672, 0.06, 0.435, 1.261),
];
export default defineEffect({
  id: 'nova/blood_sun',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 937,
  duration: 1.84,
  phases: phases(['anticipation', 0.435], ['impact', 0.874], ['dissipation', 1.84]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
  rigView: 'elevated',
});
