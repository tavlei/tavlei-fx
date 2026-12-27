// A pair of folded carnivorous leaves around a copper seed.
import { tongues, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#3f6929',
  fire = '#c4fc58',
  delay = 0.537,
  life = 1.617;
const emitters: Emitter[] = [
  ...burstCore('toad_lips', 'briar', 'silt', ink, fire, delay, life, 17, 1.055, 0.187),
  ...bindPoint('target', [
    ...ringSpray('spores', 7, 0.739, 1.574, fade(fire, ink), 0.387),
    ...tongues('leaves', 5, 1.712, 0.229, 0.723, fade('#faffc2', fire), 0.471),
    ...foil('nectar', 'impact', [0, 1.327, 0], 0.551, 0.209, 1.027, 11, fade('#fde694', '#b54622'), 0.409),
  ]),
];
export default defineEffect({
  id: 'aoe/snap_trap',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.584,
  phases: phases(['telegraph', 0.537], ['impact', 1.357], ['linger', 2.154], ['dissipation', 2.584]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
