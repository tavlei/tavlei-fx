// A high diving turn packs into a double roll with a low thunder clap.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['drive', 'bound', 'tight', 'fold', 'tight', 'fold', 'land'], 1.195, '#d78133', '#fff4c3', 'scrape', {
    roll: -720,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/rolling_thunder',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 139,
  duration: 2.252,
  phases: phases(['anticipation', 0.191], ['travel', 1.386], ['impact', 1.601], ['dissipation', 2.252]),
  motion: { kind: 'arc', height: 0.699 },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
