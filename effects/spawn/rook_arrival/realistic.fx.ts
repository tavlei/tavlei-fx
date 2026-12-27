// A stone rook snaps onto a marked square with a burst of mortar.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('rook_arrival', ['#fffce7', '#b5a489', '#473946'], 1.192, 10, -0.279, 1.51, 0.57),
];
export default defineEffect({
  id: 'spawn/rook_arrival',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 625,
  duration: 2.526,
  phases: phases(['anticipation', 0.57], ['impact', 1.538], ['linger', 1.762], ['dissipation', 2.526]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
