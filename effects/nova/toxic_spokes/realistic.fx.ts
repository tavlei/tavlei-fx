// Seven pointed acid splashes leave a perforated waist behind a broken rim.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('toxic_spokes', ['#fffdb6', '#cddf22', '#52711a'], 14, 0.66, 0.137, 0.389, 1.328),
];
export default defineEffect({
  id: 'nova/toxic_spokes',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 946,
  duration: 1.861,
  phases: phases(['anticipation', 0.389], ['impact', 0.828], ['dissipation', 1.861]),
  motion: { kind: 'none' },
  defaultElement: 'acid',
  elements: colors('acid'),
  emitters,
  rigView: 'elevated',
});
