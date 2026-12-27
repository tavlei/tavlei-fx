// A stone punches through a molten skin. White-hot drops arc back into the pool, the cavity blackens and a column of steam escapes.
import { fracture, stamp, plume, grains, spray } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, clip, sheet, gradient, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp(
    'slag',
    'pit_splash',
    1.85,
    gradient(
      [0, '#ffc04a', 1],
      [0.12, '#ff5e0b', 1],
      [0.34, '#b33213', 1],
      [0.68, '#4f2e25', 0.95],
      [1, '#361f1a', 0],
    ),
    2.53,
  ),
  stamp('crust', 'zone_mine_cracks', 1.44, fade('#ff9e32', '#90240c'), 1.69, 0.194, -2),
  part({
    id: 'jet',
    phase: 'impact',
    size: 1.68,
    lifetime: 0.82,
    color: fade('#ffffff'),
    textureSheet: sheet,
    render: { ...paint(clip('fire_burst_r6_s801'), 0, 1.16), material: 'thermal' },
  }),
  part({
    id: 'hot_skin',
    phase: 'impact',
    lifetime: 1.32,
    size: 1.24,
    color: gradient(
      [0, '#ffe89f', 1],
      [0.1, '#ffb840', 0.91],
      [0.4, '#eb5217', 0.83],
      [0.68, '#ac3216', 0.62],
      [1, '#581f12', 0],
    ),
    sizeOverLifetime: [
      [0, 0.47],
      [0.16, 1],
      [0.52, 0.82],
      [1, 0.4],
    ],
    render: paint(sprite('contact_burst'), 1, 1.39),
  }),
  spray('melt', [0.05, 2.68, 0], 1.08, 24, fade('#ffda71', '#fc5013'), [0.58, 0.99], [0.045, 0.129]),
  grains('cinders', 33, 0.11, 1.59, 2.21, 6.88, [0.42, 1.13], [0.017, 0.046], fade('#fefac9', '#fc6c16')),
  fracture('scoria', 12, 1.73, 1.27, [0.072, 0.187], fade('#9a3e17', '#3f302c')),
  plume('hiss', 'smoke_plume', swell('#acaba9', '#6b6460'), 1.92, 2.28, 0.252, [0.27, 0.46, 0], 0.68),
];
export default defineEffect({
  id: 'impact_surface/lava',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.64,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.64]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
  materials: {
    thermal: {
      nodes: [
        { node: 'flipbook', blend: true },
        {
          node: 'ramp',
          input: 'luma',
          gradient: gradient(
            [0, '#4e1509', 0.58],
            [0.085, '#b82c0b', 0.86],
            [0.31, '#f36412', 0.94],
            [0.68, '#ffc251', 1],
            [1, '#fffad4', 1],
          ),
        },
        { node: 'soft', distance: 0.123 },
      ],
    },
  },
  lights: [
    {
      id: 'heat',
      anchor: 'target',
      phase: 'impact',
      range: 1.53,
      color: '#ff8538',
      intensity: [
        [0, 2],
        [0.43, 1.36],
        [1, 0.16],
      ],
    },
  ],
});
