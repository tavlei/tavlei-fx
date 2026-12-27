// Radial frost striations bloom in a cold ripple and scatter flecks of ice.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('hail_point', '#1886eb', '#9ffffe', 0.903, [33, 61, 83, 119, 146, 188, 286], 0.163),
];
export default defineEffect({
  id: 'impact/hail_point',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 936,
  duration: 1.179,
  phases: phases(['impact', 0.369], ['dissipation', 1.179]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
