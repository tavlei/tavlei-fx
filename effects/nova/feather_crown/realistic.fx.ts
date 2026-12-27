// Nine feather tips stretch outward as a bright, scalloped crest.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('feather_crown', ['#ffe588', '#f14d13', '#841c26'], 9, 0.68, 0.47, 0.251, 0.859),
];
export default defineEffect({
  id: 'nova/feather_crown',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 923,
  duration: 1.254,
  phases: phases(['anticipation', 0.251], ['impact', 0.69], ['dissipation', 1.254]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
