// Whalebone ribs closing inwards in parallel arcs over a spinal ridge.
import { fracture, plume } from '../../../spec/src/debris';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#41312c',
  fire = '#ffda97',
  delay = 0.49,
  life = 1.591;
const emitters: Emitter[] = [
  ...burstCore('ribs', 'iris', 'chipped', ink, fire, delay, life, 36, 1.02, 0.188),
  ...bindPoint('target', [
    fracture('bone', 28, 2.574, 1.619, [0.09, 0.197], fade('#ffe9ba', ink)),
    plume('ashes', 'dust_kick', fade('#dac8ad', '#61424d'), 2.399, 0.846, 0.124),
    ...rimLights(12, 0.911, 0.357, ink, fire, 0.793, 1.334),
  ]),
];
export default defineEffect({
  id: 'aoe/rib_prison',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.511,
  phases: phases(['telegraph', 0.49], ['impact', 1.31], ['linger', 2.081], ['dissipation', 2.511]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
