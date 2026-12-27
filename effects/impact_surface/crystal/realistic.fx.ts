// A hard prismatic impact chips the surface. The loose facets ring in three delayed flashes as shards skip out of the light.
import { aperture } from '../../../spec/src/voltage';
import { fracture, stamp, grains } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('stars', 'pit_star', 2.32, fade('#b7b4ee', '#5561a3'), 2.04),
  part({
    id: 'corona',
    phase: 'impact',
    size: 1.63,
    lifetime: 0.54,
    color: fade('#ebe0ff', '#8055ff', 0.68),
    render: paint(sprite('contact_burst'), 0, 1.31),
  }),
  fracture('facets', 38, 2.39, 1.75, [0.083, 0.243], fade('#d9caff', '#705cbb'), 'facet_chips', { gravity: 7.3 }),
  fracture('crystal', 12, 3.18, 0.92, [0.163, 0.33], fade('#e3f2ff', '#b579dc'), 'facet_chips', {
    time: 0.05,
    gravity: 8.66,
  }),
  ...ring(3, (a, i) =>
    at(
      radial(a, 0.32 + i * 0.17, 0.46 - i * 0.103),
      aperture('glint_' + i, 'impact', 0, 1.2 - i * 0.22, 0.387, fade('#effcff', '#af84fc')),
      0.05 + i * 0.14,
    ),
  ),
  grains('dust', 21, 0.12, 1.26, 2.23, 5.24, [0.66, 1.27], [0.015, 0.043], fade('#ffffff', '#99c9ff'), 0.019),
];
export default defineEffect({
  id: 'impact_surface/crystal',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    ice: {
      crystal: fade('#c8ffff', '#5895c1'),
      stars: fade('#96ddff', '#1279c2'),
      facets: fade('#d7f7ff', '#75afd6'),
      corona: fade('#defdff', '#609abb'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
