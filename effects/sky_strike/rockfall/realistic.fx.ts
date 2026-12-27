// A run of unequal stones falls into a pile. The final slab lands at an angle, throwing a layer of shale out from under the heap.
import { fracture, stamp, skirt } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { plunge, shadeBelow } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  fade,
  swell,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  colors,
} from '../../../spec/src/layers';
const pile = Array.from({ length: 7 }, (_, i) => {
  const position = radial(
    i * 2.4,
    i === 6 ? 0.09 : 0.38 + 0.087 * (i % 3),
    i === 6 ? 0.61 : 0.181 + 0.033 * (i % 3),
  );
  const high: Vec3 = [position[0] - 0.164, 2.36 + 0.096 * (i % 3), position[2] + 0.137];
  const delay = i * 0.15 + 0.013 * (i % 2),
    size = i === 6 ? 0.79 : 0.507 + (i % 3) * 0.112;
  return [
    ...plunge({
      id: 'block_' + i,
      top: high,
      foot: position,
      size,
      delay,
      lead: 0.488,
      flight: 0.35,
      gravity: 9.8,
      model: 'basalt',
      turn: [i * 13, 62 * i, 13 + i * 18],
      hang: 2.69 - delay,
      shade: fade('#d1b99b', '#9b856f'),
    }),
    ...at(
      position,
      part({
        id: 'marl_' + i,
        phase: 'impact',
        size: 1.21,
        lifetime: 1.11,
        textureSheet: sheet,
        velocity: [0.07, 0.128, 0.03],
        color: swell('#cab69e', '#8d745e'),
        render: paint(sprite('dust_kick'), 0),
      }),
      delay,
    ),
    ...at(
      [position[0], 0.042, position[2]],
      part({
        id: 'track_' + i,
        phase: 'impact',
        lifetime: 2.62 - delay,
        size: 1.19,
        color: fade('#5b5144', '#473e33'),
        render: flat('soft_circle', -2),
      }),
      delay,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  shadeBelow(2.42, 0.488),
  ...pile,
  stamp('mark', 'pit_chipped', 2.31, fade('#9d856c', '#5f4c41'), 2.75),
  front('edge', 3.81, 1.04, swell('#a68e79', '#796d62'), 0.909, true),
  fracture('gravel', 26, 1.72, 1.79, [0.066, 0.187], fade('#c3b094', '#7e6f62'), 'rock_chips', { time: 0.21 }),
  fracture('slate', 17, 2.04, 2.13, [0.069, 0.221], fade('#c6af97', '#75665b'), 'rock_chips', { time: 0.94 }),
  skirt('rubble', swell('#b9916d', '#7a6553', 0.75), 0.73, 0.96, 1.31, 0.98),
];
export default defineEffect({
  id: 'sky_strike/rockfall',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 3.34,
  phases: phases(['telegraph', 0.488], ['impact', 1.84], ['linger', 2.53], ['dissipation', 3.34]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
