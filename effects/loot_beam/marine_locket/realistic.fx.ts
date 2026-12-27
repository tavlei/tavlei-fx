// A turquoise porthole opens on three little crests in a scalloped frame.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('marine_locket', 'moons', 2.55, 17, 48, 0.148, 0.076, '#1874d3', '#a8ffff'),
];
export default defineEffect({
  id: 'loot_beam/marine_locket',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1337,
  duration: 2.55,
  phases: phases(['loop', 2.55]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
