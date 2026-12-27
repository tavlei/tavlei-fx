// A planted heel launches a green jumping kick with a sharp midair extension.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['low', 'bound', 'scissor', 'kick', 'land'], 0.833, '#7cb94d', '#e6fcac', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/spring_kick',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 124,
  duration: 1.89,
  phases: phases(['anticipation', 0.191], ['travel', 1.024], ['impact', 1.239], ['dissipation', 1.89]),
  motion: { kind: 'arc', height: 0.588 },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
