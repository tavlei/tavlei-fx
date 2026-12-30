// An alchemist’s vial splits along a jagged fault and exhales a puff of vapour.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('broken_vial', ['#f4feb5', '#9ed82c', '#255732'], 1.44, 11, -0.186, 1.588, 0),
];
export default defineEffect({
  id: 'death/broken_vial',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 608,
  duration: 1.809,
  phases: phases(['impact', 0.471], ['linger', 1.44], ['dissipation', 1.809]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
