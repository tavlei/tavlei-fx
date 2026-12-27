// A vine bow holds a nocked luminous shaft and curled bark tips.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...relicBeam('vine_bow', 'briar', 3.05, 17, 34, 0.114, 0.024, '#248741', '#edfc6d')];
export default defineEffect({
  id: 'loot_beam/vine_bow',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1335,
  duration: 3.05,
  phases: phases(['loop', 3.05]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
