// A short heavy footfall dents a crust of frost, first pushing out a powder lip and then dislodging a few pebbles.
import { fracture, stamp, grains, skirt } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('depression', 'pit_silt', 1.29, fade('#576780', '#3e5b73'), 1.46),
  stamp('ice', 'pit_star', 1.47, fade('#c7e7ff', '#698297'), 1.118, 0.043, -2),
  front('powder_edge', 2.49, 0.701, swell('#97b6d4', '#628499'), 0.01, true),
  skirt('powder', swell('#869eb7', '#718699', 0.72), 0.57, 0.67, 1.03),
  fracture('pebbles', 11, 1.73, 1.14, [0.079, 0.171], fade('#d9eff8', '#738196')),
  grains('sand', 27, 0.11, 1.11, 1.13, 7.14, [0.36, 0.61], [0.012, 0.032], fade('#ebf9ff', '#a7b9d0'), 0.015),
];
export default defineEffect({
  id: 'ground_slam/stomp',
  style: 'realistic',
  taxonomy: {
    role: 'ground_slam',
    attach: ['caster', 'area'],
    lifecycle: 'one_shot',
    intensity: 'basic',
    perf: 'pc',
  },
  seed: 77,
  duration: 1.61,
  phases: phases(['impact', 0.51], ['linger', 0.81], ['dissipation', 1.61]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice', {
    earth: {
      depression: fade('#9b775b', '#514239'),
      ice: fade('#9c7a5e', '#795c46'),
      powder: swell('#be9a72', '#84775e'),
      pebbles: fade('#c69c6e', '#72513a'),
      powder_edge: swell('#dcc297', '#846445'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
