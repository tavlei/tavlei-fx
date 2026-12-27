// A double needle sits above four compass points and a black enamel rose.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('rose_compass', 'prism', 2.65, 9, 20, 0.165, 0.102, '#c9301b', '#ffe083'),
];
export default defineEffect({
  id: 'loot_beam/rose_compass',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1338,
  duration: 2.65,
  phases: phases(['loop', 2.65]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
