// Forked blue shocks divide a cut electric ring.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('bolt_surge', ['#f3ffff', '#6998ff', '#4b2faf'], 14, 0.78, 0.168, 0.389, 0.993),
];
export default defineEffect({
  id: 'nova/bolt_surge',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 941,
  duration: 1.526,
  phases: phases(['anticipation', 0.389], ['impact', 0.828], ['dissipation', 1.526]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  rigView: 'elevated',
});
