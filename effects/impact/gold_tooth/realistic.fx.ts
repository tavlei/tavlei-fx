// A blunt cog tooth stamps a serrated impression and releases short brass burrs.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('gold_tooth', '#cc6014', '#ffc043', 0.765, [6, 24, 42, 138, 163], 0.246),
];
export default defineEffect({
  id: 'impact/gold_tooth',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 939,
  duration: 1.041,
  phases: phases(['impact', 0.369], ['dissipation', 1.041]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
