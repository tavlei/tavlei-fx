// A short fiery takeoff curls into a high vault and a heavy two-footed landing.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['low', 'stride', 'hurdle', 'flare', 'plant'], 0.85, '#ff6725', '#fff7aa', 'scrape', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/flare_vault',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 119,
  duration: 1.907,
  phases: phases(['anticipation', 0.191], ['travel', 1.041], ['impact', 1.256], ['dissipation', 1.907]),
  motion: { kind: 'arc', height: 0.873 },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
