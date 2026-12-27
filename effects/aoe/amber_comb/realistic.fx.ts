// A spiral staircase of amber hexagonal columns, each with a polished cap.
import { plume } from '../../../spec/src/debris';
import { ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#a45412',
  fire = '#ffde4d',
  delay = 0.492,
  life = 1.42;
const emitters: Emitter[] = [
  ...burstCore('honey', 'hive', 'grain', ink, fire, delay, life, 11, 0.914, 0.31),
  ...bindPoint('target', [
    ...rimLights(18, 1.137, 0.434, ink, fire, 0.777, 1.28),
    ...ringSpray('bees', 6, 0.861, 1.647, fade('#ffed9f', fire), 0.428),
    plume('pollen', 'debris_burst', fade(fire, ink), 2.747, 0.614, 0.183, [0, 0.16, 0], 0.81),
  ]),
];
export default defineEffect({
  id: 'aoe/amber_comb',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.342,
  phases: phases(['telegraph', 0.492], ['impact', 1.312], ['linger', 1.912], ['dissipation', 2.342]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
