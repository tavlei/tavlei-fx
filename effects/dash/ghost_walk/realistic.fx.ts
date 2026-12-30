// Three ghostly silhouettes stretch into a low, vanishing stride.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['scout', 'pass', 'rush'], 0.519, '#8355ec', '#c9b7ff', 'wake', { roll: 0, spin: 0, lean: 0 }),
];
export default defineEffect({
  id: 'dash/ghost_walk',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 126,
  duration: 1.638,
  phases: phases(['anticipation', 0.253], ['travel', 0.772], ['impact', 0.987], ['dissipation', 1.638]),
  motion: { kind: 'arc', height: 0.011 },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
