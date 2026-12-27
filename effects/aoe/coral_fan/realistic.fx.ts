// A branching fan coral with anemones and yellow-polyped tips.
import { front, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#864370',
  fire = '#ffc184',
  delay = 0.512,
  life = 1.663;
const emitters: Emitter[] = [
  ...burstCore('reef', 'lace', 'splash', ink, fire, delay, life, -6, 0.985, 0.308),
  ...bindPoint('target', [
    ...ringSpray('bubbles', 9, 0.723, 2.1, fade('#c2ffff', '#56c8df'), 0.246),
    ...foil('stars', 'impact', [0, 1.175, 0.074], 0.91, 0.139, 1.071, 28, swell('#ffe2bb', '#f8789d'), 0.506),
    front('spray', 3.421, 0.777, fade('#bbffff', '#347593'), 0.228, true),
  ]),
];
export default defineEffect({
  id: 'aoe/coral_fan',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.605,
  phases: phases(['telegraph', 0.512], ['impact', 1.332], ['linger', 2.175], ['dissipation', 2.605]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
