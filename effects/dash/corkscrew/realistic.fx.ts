// An indigo coil traces a full aerial twist between two bright flares.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['rush', 'bound', 'dive', 'glide', 'land'], 0.899, '#b689fe', '#f1dfff', 'wake', {
    roll: 0,
    spin: 360,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/corkscrew',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 121,
  duration: 2.018,
  phases: phases(['anticipation', 0.253], ['travel', 1.152], ['impact', 1.367], ['dissipation', 2.018]),
  motion: { kind: 'arc', height: 0.61 },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
