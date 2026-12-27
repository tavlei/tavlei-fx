// A wet plug of earth splits under pressure, falls as heavy drops and leaves satellite splats around a dark depression.
import { fracture, stamp, grains, spray } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('wet', 'pit_splash', 2.18, fade('#946647', '#664431'), 2.15),
  stamp('pit', 'pit_silt', 0.95, fade('#634231', '#3b281e'), 2.1, 0.044, -2),
  spray('drops', [0.28, 2.8, 0.03], 1.13, 33, fade('#9a7152', '#4d3123'), [0.57, 1.02], [0.046, 0.132]),
  grains('beads', 32, 0.188, 1.62, 1.54, 7.3, [0.41, 0.82], [0.031, 0.075], fade('#cab08b', '#70533e'), 0.026),
  fracture('plug', 8, 3.32, 0.67, [0.16, 0.26], fade('#a87951', '#493124'), 'rock_chips', {
    time: 0.023,
    life: [0.82, 1.29],
    gravity: 8.53,
  }),
  ...ring(7, (a, i) =>
    at(
      radial(a, 0.73 + 0.14 * (i % 3), 0.03),
      part({
        id: 'satellite_' + i,
        phase: 'impact',
        size: 0.36 + 0.046 * (i % 3),
        lifetime: 1.39,
        rotation: i * 42,
        color: fade('#946443', '#624437'),
        sizeOverLifetime: [
          [0, 0.34],
          [0.09, 1],
          [1, 1.14],
        ],
        render: flat(sprite('pit_splash'), -1),
      }),
      0.41 + 0.059 * (i % 4),
    ),
  ),
];
export default defineEffect({
  id: 'impact_surface/mud',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    water: {
      wet: fade('#5b817b', '#334948'),
      drops: fade('#96babc', '#507771'),
      plug: fade('#7b9689', '#354944'),
      beads: fade('#e0eee6', '#506866'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
