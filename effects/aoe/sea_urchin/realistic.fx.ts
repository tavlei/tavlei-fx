// Rough ridges of a blue shell, smashed apart along a serrated centreline.
import { front, shunt, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#236989',
  fire = '#75f4ff',
  delay = 0.427,
  life = 1.392;
const emitters: Emitter[] = [
  ...burstCore('shell', 'tide', 'splash', ink, fire, delay, life, 33, 0.966, 0.184),
  ...bindPoint('target', [
    ...ringSpray('foam', 13, 1.005, 2.479, fade('#ffffff', fire)),
    ...shunt('pearl', 7, 1.461, 2.328, fade(fire, '#856bbf'), 'ice', 0.233),
    front('surf', 3.35, 0.787, swell(fire, ink), 0.319, true),
  ]),
];
export default defineEffect({
  id: 'aoe/sea_urchin',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.249,
  phases: phases(['telegraph', 0.427], ['impact', 1.247], ['linger', 1.819], ['dissipation', 2.249]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
