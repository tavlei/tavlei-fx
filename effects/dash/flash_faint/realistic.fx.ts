// A false start breaks into two brief yellow feints and a final lunge.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['ready', 'guard', 'skid', 'lunge'], 0.615, '#efb317', '#fffbea', 'scrape', {
    roll: 0,
    spin: 0,
    lean: 31,
  }),
];
export default defineEffect({
  id: 'dash/flash_faint',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 133,
  duration: 1.641,
  phases: phases(['anticipation', 0.16], ['travel', 0.775], ['impact', 0.99], ['dissipation', 1.641]),
  motion: { kind: 'arc', height: 0.086 },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
