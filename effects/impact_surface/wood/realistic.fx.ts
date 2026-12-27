// Long splinters shear along the grain with a dry sawdust puff. Smaller fibres follow on the reverse side of the tear.
import { fracture, stamp, plume, grains, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('tear', 'pit_grain', 1.46, fade('#b4875a', '#875f43'), 2.17),
  fracture('split', 21, 2.54, 1.29, [0.12, 0.359], fade('#dfb986', '#926137'), 'spall_chips', {
    bias: [0.61, 0, 0.02],
  }),
  fracture('wedge', 13, 1.92, 0.97, [0.1, 0.24], fade('#e6c898', '#a77146'), 'spall_chips', {
    time: 0.067,
    bias: [-0.67, 0.22, 0.13],
  }),
  grains('dust', 48, 0.12, 1.38, 1.71, 5.51, [0.57, 1.24], [0.012, 0.038], fade('#fdd8a3', '#af7544'), 0.07),
  plume('puff', 'dust_kick', swell('#e4c499', '#be956d'), 2.03, 1.26, 0, [0.123, 0.17, 0], 0.96),
  skirt('sawdust', swell('#dbb581', '#956f54', 0.63), 0.75, 0.82, 1.02),
];
export default defineEffect({
  id: 'impact_surface/wood',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
