// A flared temple bell with a tall ring and a glowing clapper.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('embers_bell', 'bolt', 2.95, 17, -48, 0.182, 0.024, '#c9301b', '#ffe083'),
];
export default defineEffect({
  id: 'loot_beam/embers_bell',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1327,
  duration: 2.95,
  phases: phases(['loop', 2.95]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
