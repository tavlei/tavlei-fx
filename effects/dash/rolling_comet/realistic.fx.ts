// A tight forward roll turns fiery spray into a moving wheel.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['low', 'fold', 'tight', 'tight', 'crouch'], 0.783, '#fc4818', '#ffb529', 'scrape', {
    roll: -360,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/rolling_comet',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 122,
  duration: 1.933,
  phases: phases(['anticipation', 0.284], ['travel', 1.067], ['impact', 1.282], ['dissipation', 1.933]),
  motion: { kind: 'arc', height: 0.341 },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
