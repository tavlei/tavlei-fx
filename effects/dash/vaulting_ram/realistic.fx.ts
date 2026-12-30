// A heavy shoulder charge drives through a short hop and skids to a stop.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['low', 'drive', 'rush', 'rush', 'plant', 'skid'], 0.715, '#b57141', '#f7df92', 'scrape', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/vaulting_ram',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 129,
  duration: 1.772,
  phases: phases(['anticipation', 0.191], ['travel', 0.906], ['impact', 1.121], ['dissipation', 1.772]),
  motion: { kind: 'arc', height: 0.272 },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
