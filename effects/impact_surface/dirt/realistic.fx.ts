// A tight fountain of damp topsoil breaks into heavy clods, dry crumbs and a thin drifting layer over the scuff.
import { fracture, stamp, plume, grains, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('mark', 'pit_silt', 1.49, fade('#745036', '#5a4034'), 2.17),
  plume('stem', 'dust_kick', fade('#af8562', '#79593c'), 2.37, 1.04, 0, [0, 0.43, 0.04]),
  fracture('clumps', 16, 3.07, 0.93, [0.085, 0.226], fade('#997451', '#4f3929'), 'rock_chips', {
    time: 0.037,
    life: [0.78, 1.31],
    gravity: 8.17,
  }),
  fracture('crumbs', 47, 2.39, 1.57, [0.03, 0.081], fade('#bc986b', '#60432a')),
  grains('flecks', 34, 0.118, 2.15, 1.25, 8.04, [0.42, 0.86], [0.017, 0.038], fade('#b48556', '#644732'), 0.031),
  skirt('mist', swell('#ab815e', '#765742', 0.66), 0.69, 0.65, 1.43),
];
export default defineEffect({
  id: 'impact_surface/dirt',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    earth: {
      clumps: fade('#c79d69', '#76614b'),
      mist: swell('#ddbd8b', '#938675'),
      crumbs: fade('#d2ad7a', '#92714b'),
      mark: fade('#a9896c', '#755047'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
