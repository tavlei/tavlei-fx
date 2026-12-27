// A blue seed rising from two concentric sets of bent ivory petals.
import { tongues } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#348384',
  fire = '#fff2ad',
  delay = 0.461,
  life = 1.61;
const emitters: Emitter[] = [
  ...burstCore('lotus_seed', 'lotus', 'thread', ink, fire, delay, life, 37, 1.09, 0.253),
  ...bindPoint('target', [
    ...foil('pollen', 'impact', [0, 1.169, 0], 0.783, 0.163, 1.352, 29, swell('#fffde1', '#ff7692'), 0.329),
    ...rimLights(9, 0.913, 0.593, ink, fire, 0.748, 0.891),
    ...tongues('sun', 7, 1.914, 0.316, 0.698, fade(fire, '#57ebca'), 0.176),
  ]),
];
export default defineEffect({
  id: 'aoe/seed_of_dawn',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.501,
  phases: phases(['telegraph', 0.461], ['impact', 1.281], ['linger', 2.071], ['dissipation', 2.501]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
