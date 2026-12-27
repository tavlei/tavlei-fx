// Four detached suckered tentacles curled over a tidal hole.
import { front, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#472560',
  fire = '#db73f3',
  delay = 0.515,
  life = 1.619;
const emitters: Emitter[] = [
  ...burstCore('squid', 'iris', 'splash', ink, fire, delay, life, 29, 0.988, 0.221),
  ...bindPoint('target', [
    ...rimLights(14, 0.948, 0.221, ink, fire, 0.707, -1.57),
    ...ringSpray('brine', 8, 1.12, 2.384, fade('#bdfff9', '#55bdeb'), 0.12),
    front('whirlpool', 3.226, 0.764, fade('#a9dbff', ink), 0.307, true),
  ]),
];
export default defineEffect({
  id: 'aoe/kraken_pool',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.564,
  phases: phases(['telegraph', 0.515], ['impact', 1.335], ['linger', 2.134], ['dissipation', 2.564]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
  rigView: 'elevated',
});
