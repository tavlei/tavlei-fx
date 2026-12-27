// A small fortress with a portcullis, broken parapet and four towers.
import { plume } from '../../../spec/src/debris';
import { shunt, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#735036',
  fire = '#ffcc69',
  delay = 0.736,
  life = 1.823;
const emitters: Emitter[] = [
  ...burstCore('fort', 'prism', 'chipped', ink, fire, delay, life, -19, 1.021, 0.271),
  ...bindPoint('target', [
    ...shunt('bricks', 13, 1.349, 2.493, fade('#edc0a1', '#8b5141')),
    plume('earth', 'dust_kick', swell('#e9c297', ink), 2.781, 0.983, 0.172, [0, 0.134, 0.014], 0.761),
    ...ringSpray('flag', 4, 0.962, 1.706, fade(fire, ink), 0.614),
  ]),
];
export default defineEffect({
  id: 'aoe/siege_keep',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.989,
  phases: phases(['telegraph', 0.736], ['impact', 1.556], ['linger', 2.559], ['dissipation', 2.989]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
