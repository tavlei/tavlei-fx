// Luminous ribs grow into an ovoid shell. Each seam opens at once and the light escapes in two wings.
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const core: Vec3 = [0, 1.267, 0],
  claw = fade('#b9edff', '#5d66fa'),
  pulse = swell('#329fff', '#6616db');
const emitters: Emitter[] = [
  ...haze('heart', core, 2.914, 2.266, { time: 0.112, tint: '#213d6a', gain: 0.87 }),
  ...ring(7, (a, k) => {
    const path = Array.from({ length: 11 }, (_, i) => {
      const p = (Math.PI * i) / 10;
      return radial(a + p * 0.774, 0.778 * Math.sin(p), 1.276 - 0.997 * Math.cos(p));
    });
    return inscription('rib_' + k, path, 0.089, 0.707, 1.056, claw, {
      time: 0.041 * k,
      taper: 0.315,
      texture: sprite('scribe_fiber'),
    });
  }),
  ...at(
    core,
    part({
      id: 'shell',
      phase: 'anticipation',
      lifetime: 1.53,
      size: 1.964,
      sizeOverLifetime: [
        [0, 0.022],
        [0.654, 0.86],
        [0.789, 1],
        [1, 0.389],
      ],
      color: pulse,
      render: paint(sprite('scribe_globe'), 1, 1.69),
    }),
  ),
  ...[-1, 1].flatMap((s, k) =>
    Array.from({ length: 7 }, (_, i) => {
      const edge: Vec3 = [s * (1.51 - 0.068 * i), 2.539 - 0.287 * i, -0.098];
      const start: Vec3 = [s * 0.144, 1.02 - 0.072 * i, 0.119];
      const spine: Vec3 = [s * (0.87 - 0.068 * i), 1.347 - 0.153 * i, -0.138];
      return [
        ...inscription('wing_' + k + '_' + i, [start, spine, edge], 0.166, 0.153, 1.03, claw, {
          phase: 'release',
          time: 0.042 * i,
          texture: sprite('scribe_fiber'),
          taper: 0.481,
        }),
        ...thread('scatter_' + k + '_' + i, start, edge, 0.043, 0.681, claw, {
          phase: 'release',
          time: i * 0.061,
          count: 7,
          spread: 0.114,
          rise: 0.167,
          wander: 0.09,
        }),
      ];
    }).flat(),
  ),
  ...nib('flare', core, 2.785, 0.562, claw, { phase: 'release' }),
  ...foil('dust', 'release', core, 1.219, 0.191, 1.318, 67, claw, 0.178),
];
export default defineEffect({
  id: 'level_up/evolve',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  seed: 80,
  duration: 2.849,
  phases: phases(['anticipation', 1.159], ['release', 1.787], ['dissipation', 2.849]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    nature: inks(emitters, {
      rib: fade('#f3ffa0', '#00cb78'),
      shell: swell('#39e48b', '#119595'),
      wing: fade('#eeffc1', '#44c57e'),
      scatter: fade('#fffdc7', '#bafd36'),
      flare: fade('#fffdea', '#eeff47'),
      dust: fade('#e6ffca', '#27ef6f'),
    }),
  }),
  emitters,
});
