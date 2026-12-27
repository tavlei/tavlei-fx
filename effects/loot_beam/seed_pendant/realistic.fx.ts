// A young shoot climbs out of a golden pendant with three bright berries.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('seed_pendant', 'lotus', 2.65, 17, -34, 0.182, 0.076, '#248741', '#edfc6d'),
];
export default defineEffect({
  id: 'loot_beam/seed_pendant',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1345,
  duration: 2.65,
  phases: phases(['loop', 2.65]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
