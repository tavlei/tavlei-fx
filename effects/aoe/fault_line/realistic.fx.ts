// A displaced ring of tall basalt blocks with narrow live seams.
import { plume } from '../../../spec/src/debris';
import { shunt, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#8d2321',
  fire = '#ff9a39',
  delay = 0.57,
  life = 1.685;
const emitters: Emitter[] = [
  ...burstCore('fault', 'solstice', 'chipped', ink, fire, delay, life, -29, 0.922, 0.227),
  ...bindPoint('target', [
    ...shunt('basalt', 9, 1.382, 2.776, fade('#ffb561', '#682d23')),
    ...ringSpray('embers', 7, 1.051, 2.213, fade('#ffff9c', fire), 0.525),
    plume('soot', 'smoke_plume', swell('#ffb25d', '#412437'), 2.188, 1.216, 0.273, [0.09, 0.48, -0.07], 0.794),
  ]),
];
export default defineEffect({
  id: 'aoe/fault_line',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.685,
  phases: phases(['telegraph', 0.57], ['impact', 1.39], ['linger', 2.255], ['dissipation', 2.685]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
