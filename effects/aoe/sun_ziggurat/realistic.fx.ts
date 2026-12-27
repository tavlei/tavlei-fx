// A stepped pyramid with floating square windows and a marble cap.
import { front } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#b17325',
  fire = '#fff1a6',
  delay = 0.618,
  life = 1.754;
const emitters: Emitter[] = [
  ...burstCore('spire', 'prism', 'metal', ink, fire, delay, life, -17, 1, 0.307),
  ...bindPoint('target', [
    ...rimLights(12, 1.163, 0.244, ink, fire, 0.687),
    ...rays('crown', 'impact', [0, 1.457, 0], 9, 0.789, 0.103, 0.619, fade(fire, '#ffb638'), 0.467, 0.16),
    front('halo', 3.329, 0.691, fade(fire, ink), 0.443),
  ]),
];
export default defineEffect({
  id: 'aoe/sun_ziggurat',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.802,
  phases: phases(['telegraph', 0.618], ['impact', 1.438], ['linger', 2.372], ['dissipation', 2.802]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
