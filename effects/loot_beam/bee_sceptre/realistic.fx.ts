// A honey sceptre with hexagonal amber cells and short glass wings.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('bee_sceptre', 'hive', 2.75, 17, 34, 0.148, 0.076, '#248741', '#edfc6d'),
];
export default defineEffect({
  id: 'loot_beam/bee_sceptre',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1325,
  duration: 2.75,
  phases: phases(['loop', 2.75]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
