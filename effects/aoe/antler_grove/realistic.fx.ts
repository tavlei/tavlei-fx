// A white antler tree with a gemstone caught in its fork.
import { shunt } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays, foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#2d784a',
  fire = '#ffdb69',
  delay = 0.503,
  life = 1.605;
const emitters: Emitter[] = [
  ...burstCore('antlers', 'briar', 'thread', ink, fire, delay, life, -15, 1, 0.274),
  ...bindPoint('target', [
    ...rays('bud', 'impact', [0, 1.224, 0.161], 7, 1.153, 0.097, 0.641, fade(fire, '#86f392'), 0.32),
    ...foil('leaves', 'impact', [0, 1.348, 0], 0.864, 0.195, 1.241, 21, swell('#d6ffb0', ink), 0.279),
    ...shunt('earth', 6, 1.274, 1.867, fade('#c29a64', '#493b2a')),
  ]),
];
export default defineEffect({
  id: 'aoe/antler_grove',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.538,
  phases: phases(['telegraph', 0.503], ['impact', 1.323], ['linger', 2.108], ['dissipation', 2.538]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
