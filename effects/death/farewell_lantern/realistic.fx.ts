// A sky lantern climbs, leaving two small tassels and a trail of embers.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('farewell_lantern', ['#fff9d2', '#ff9452', '#a1432b'], 1.13, 13, -0.279, 1.276, 0),
];
export default defineEffect({
  id: 'death/farewell_lantern',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 610,
  duration: 1.499,
  phases: phases(['impact', 0.471], ['linger', 1.13], ['dissipation', 1.499]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
