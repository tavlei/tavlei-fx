// Copper bell erupting from three separate sound rings.
import { front, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#115269',
  fire = '#ffdd78',
  delay = 0.391,
  life = 1.49;
const emitters: Emitter[] = [
  ...burstCore('bell_mouth', 'braid', 'metal', ink, fire, delay, life, 7, 0.98, 0.213),
  ...bindPoint('target', [
    ...ring(3, (_, i) => [
      front('peal_' + i, 3.441, 0.647, fade(i === 1 ? '#91f6f7' : fire, ink), 0.23 + i * 0.213),
    ]),
    ...rays('clang', 'impact', [0, 0.854, 0], 12, 1.475, 0.121, 0.374, fade('#ffffc8', fire), 0.248),
    ...ringSpray('chime', 9, 0.997, 1.314, fade(fire), 0.151),
  ]),
];
export default defineEffect({
  id: 'aoe/thunder_bell',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.311,
  phases: phases(['telegraph', 0.391], ['impact', 1.211], ['linger', 1.881], ['dissipation', 2.311]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
  rigView: 'elevated',
});
