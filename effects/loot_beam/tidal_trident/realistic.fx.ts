// A teal trident with an anchor grip forks into three unequal tines.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('tidal_trident', 'tide', 3.05, 9, 20, 0.199, 0.05, '#bb5c2b', '#76f5de'),
];
export default defineEffect({
  id: 'loot_beam/tidal_trident',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1328,
  duration: 3.05,
  phases: phases(['loop', 3.05]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
