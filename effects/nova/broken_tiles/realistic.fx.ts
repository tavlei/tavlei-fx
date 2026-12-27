// Four overlapping broken squares kick brown dust out of the joints.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('broken_tiles', ['#ffdb9d', '#da9354', '#635247'], 8, 0.47, 0, 0.343, 1.328),
];
export default defineEffect({
  id: 'nova/broken_tiles',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 930,
  duration: 1.815,
  phases: phases(['anticipation', 0.343], ['impact', 0.782], ['dissipation', 1.815]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
