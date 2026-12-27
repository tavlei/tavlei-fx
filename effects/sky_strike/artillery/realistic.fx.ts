// A falling shell traces a shallow diagonal into the terrain. The flash lights a fluted dust curtain, then two plumes fold over the smouldering hole.
import { fracture, stamp, plume } from '../../../spec/src/debris';
import { front, shunt, ringSpray } from '../../../spec/src/rupture';
import { plunge, shadeBelow } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { clip, sheet, fade, swell, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  shadeBelow(1.71, 0.57),
  ...plunge({
    id: 'shell',
    model: 'shell',
    top: [-1.35, 2.08, 0.18],
    foot: [0, 0.06, 0],
    turn: [6, -4, 29],
    size: 1.12,
    flight: 0.406,
    lead: 0.57,
    delay: 0,
    gravity: 6.32,
    glow: fade('#fff2b1', '#fa651b'),
  }),
  stamp('scar', 'pit_chipped', 2.61, fade('#9a7052', '#544137'), 3.18),
  stamp('cracks', 'ground_fissure', 2.78, fade('#452a20', '#36281e'), 2.84, 0.05, -2),
  ...at(
    [0, 0.711, 0],
    part({
      id: 'blast',
      phase: 'impact',
      lifetime: 0.981,
      size: 2.53,
      textureSheet: sheet,
      color: fade('#ffffff'),
      render: paint(clip('fire_explosion_s13'), 1, 1.42),
    }),
  ),
  front('rim', 4.07, 0.781, fade('#ffcb92', '#dc7e3c'), 0.024),
  front('dust', 4.09, 1.27, swell('#c1956c', '#776151'), 0.12, true),
  plume('soot', 'smoke_plume', swell('#c29f91', '#736e73'), 2.77, 2.87, 0.156, [0.053, 0.227, 0]),
  plume('cap', 'smoke_billow', swell('#94897d', '#676363'), 2.42, 2.44, 0.49, [-0.18, 0.34, 0.048], 0.89),
  plume('loam', 'debris_burst', fade('#e7aa69', '#9a7854'), 3.41, 1.33, 0.053, [0.066, 0.22, 0.097]),
  fracture('gravel', 32, 3.09, 1.86, [0.082, 0.224], fade('#c7996c', '#71523d'), 'rock_chips', {
    life: [0.66, 1.43],
    gravity: 8.47,
  }),
  ...ringSpray('jet', 12, 0.37, 2.76, fade('#fff3a7', '#da4d11')),
  ...shunt('shale', 9, 2.28, 1.17, fade('#ad8563', '#765d4a')),
];
export default defineEffect({
  id: 'sky_strike/artillery',
  style: 'realistic',
  taxonomy: {
    role: 'sky_strike',
    attach: ['point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 78,
  duration: 3.84,
  phases: phases(['telegraph', 0.57], ['impact', 1.58], ['linger', 2.54], ['dissipation', 3.84]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: {
      shell_trail: fade('#effaff', '#8493a5'),
      blast: fade('#f0d29d', '#937453'),
      dust: swell('#d4c7b0', '#897b69'),
      rim: fade('#ddb378', '#776046'),
      soot: swell('#aba8a5', '#6d6e70'),
    },
  }),
  emitters,
  lights: [
    {
      id: 'burst',
      phase: 'impact',
      anchor: 'target',
      color: 'element',
      range: 2.72,
      intensity: [
        [0, 3.48],
        [0.21, 1.87],
        [0.59, 0.55],
        [1, 0.05],
      ],
    },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.082, frequency: 14, seconds: 0.33 }] },
});
