// A broken tomb slab, three leaning headstones and a glowing inset glyph.
import { fracture, plume } from '../../../spec/src/debris';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#36274e',
  fire = '#c594ff',
  delay = 0.676,
  life = 1.854;
const emitters: Emitter[] = [
  ...burstCore('cenotaph', 'moons', 'chipped', ink, fire, delay, life, -21, 1.014, 0.254),
  ...bindPoint('target', [
    plume('ghost', 'smoke_wisp', swell('#c494f8', ink), 2.456, 1.348, 0.246, [0.162, 0.487, -0.176], 0.684),
    fracture('earth', 31, 2.501, 1.484, [0.092, 0.224], fade('#bc9e8e', '#322531')),
    ...rimLights(7, 0.885, 0.29, ink, fire, 0.756, -0.43),
  ]),
];
export default defineEffect({
  id: 'aoe/tombstone',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.96,
  phases: phases(['telegraph', 0.676], ['impact', 1.496], ['linger', 2.53], ['dissipation', 2.96]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
