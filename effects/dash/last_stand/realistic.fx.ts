// A short gold step ends with a kneeling guard and a delayed flash of resolve.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['ready', 'pass', 'guard', 'kneel'], 0.701, '#ffa441', '#fffbda', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/last_stand',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 141,
  duration: 1.82,
  phases: phases(['anticipation', 0.253], ['travel', 0.954], ['impact', 1.169], ['dissipation', 1.82]),
  motion: { kind: 'arc', height: 0.078 },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
