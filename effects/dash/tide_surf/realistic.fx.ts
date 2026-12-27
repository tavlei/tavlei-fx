// A rider carves across a small blue crest before lifting both arms.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['low', 'slide', 'glide', 'sail', 'guard'], 0.962, '#22d0e4', '#e7fff3', 'wake', {
    roll: 0,
    spin: 0,
    lean: 36,
  }),
];
export default defineEffect({
  id: 'dash/tide_surf',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 131,
  duration: 2.081,
  phases: phases(['anticipation', 0.253], ['travel', 1.215], ['impact', 1.43], ['dissipation', 2.081]),
  motion: { kind: 'arc', height: 0.259 },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
