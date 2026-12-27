// Large red claws with ivory cutting edges close to the centre.
import { spray } from '../../../spec/src/debris';
import { shunt } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#96211c',
  fire = '#ffa53e',
  delay = 0.412,
  life = 1.241;
const emitters: Emitter[] = [
  ...burstCore('pincers', 'tide', 'grain', ink, fire, delay, life, -14, 0.988, 0.196),
  ...bindPoint('target', [
    ...shunt('shells', 8, 1.44, 1.974, fade('#ffd396', ink), 'ice'),
    ...rays('snap', 'impact', [0, 1.374, 0], 6, 1.163, 0.139, 0.348, fade('#fffa94', fire), 0.285, 0.517),
    spray('foam', [0, 2.31, 0], 1.466, 29, fade('#d9fbff', '#568bba'), [0.31, 0.738], [0.034, 0.087]),
  ]),
];
export default defineEffect({
  id: 'aoe/crab_clutch',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.083,
  phases: phases(['telegraph', 0.412], ['impact', 1.232], ['linger', 1.653], ['dissipation', 2.083]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
