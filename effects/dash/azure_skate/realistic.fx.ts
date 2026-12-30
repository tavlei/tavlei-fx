// A skating push cuts a curling wake into the floor.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['skid', 'toe', 'skid', 'stride', 'skid'], 0.84, '#278af8', '#b8f4ff', 'wake', {
    roll: 0,
    spin: 0,
    lean: 23,
  }),
];
export default defineEffect({
  id: 'dash/azure_skate',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 127,
  duration: 1.99,
  phases: phases(['anticipation', 0.284], ['travel', 1.124], ['impact', 1.339], ['dissipation', 1.99]),
  motion: { kind: 'arc', height: 0.036 },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
