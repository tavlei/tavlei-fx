// A skater drops below the line of fire and slides into a fan of ice splinters.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['guard', 'skid', 'slide', 'slide', 'kneel'], 0.751, '#74eaff', '#e5ffff', 'wake', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/glacier_slide',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 120,
  duration: 1.839,
  phases: phases(['anticipation', 0.222], ['travel', 0.973], ['impact', 1.188], ['dissipation', 1.839]),
  motion: { kind: 'straight' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
