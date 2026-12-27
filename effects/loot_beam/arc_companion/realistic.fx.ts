// A pair of electrodes hold a bent plasma filament in a steel frame.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('arc_companion', 'bolt', 2.95, 17, 41, 0.114, 0.076, '#1874d3', '#a8ffff'),
];
export default defineEffect({
  id: 'loot_beam/arc_companion',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1341,
  duration: 2.95,
  phases: phases(['loop', 2.95]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
