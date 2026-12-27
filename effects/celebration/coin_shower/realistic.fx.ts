// A fountain of embossed coins lands with two small bounces and a scatter of golden dust.
import { nib, haze } from '../../../spec/src/channel';
import { reward, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  sheet,
  bounce,
  gradient,
  fade,
  swell,
  paint,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const spark = fade('#fce98f', '#d88326');
const emitters: Emitter[] = [
  ...nib('star', [0, 0.241, 0], 1.267, 0.51, spark),
  ...Array.from({ length: 6 }, (_, i) =>
    at(
      [0, 0.081, 0],
      part({
        id: 'mint_' + i,
        phase: 'release',
        count: 4,
        lifetime: [1.519, 2.087],
        rotation3d: [
          [-63, 58],
          [-37, 38],
          [0, 359],
        ],
        shape: sphere(0.089),
        velocity: [-0.87 + i * 0.35, 5.348 + 0.36 * Math.cos(i * 3.1), 0],
        speed: [0.073, 0.79],
        collision: { ...bounce, bounce: 0.382, lifetimeLoss: 0.119 },
        gravity: 9.81,
        size: [0.257, 0.417],
        color: gradient([0, '#ffffff', 0.773], [0.15, '#ffebc7', 1], [0.86, '#fff4d5', 1], [1, '#f7b541', 0]),
        render: reward('crown_coin', 2, 1.193),
      }),
      i * 0.094,
    ),
  ).flat(),
  ...haze('dust', [0, 0.53, -0.14], 1.244, 1.581, { tint: '#693c39', time: 0.038 }),
  part({
    id: 'gold',
    phase: 'release',
    count: 68,
    shape: circle(0.104),
    speed: [0.41, 1.463],
    velocity: [0, 4.476, 0],
    gravity: 9.81,
    collision: bounce,
    lifetime: [0.472, 1.351],
    size: [0.014, 0.044],
    color: spark,
    render: streak(0.033, 4, 1.603),
  }),
  ...foil('reflections', 'release', [0, 1.461, 0.122], 0.816, 0.14, 1.199, 38, spark, 0.328),
  part({
    id: 'impact',
    phase: 'dissipation',
    anchor: 'source',
    count: 8,
    shape: sphere(0.271),
    velocity: [0, 0.22, 0],
    speed: [0.065, 0.431],
    size: [0.341, 0.868],
    lifetime: [0.369, 0.826],
    rotation: [-12, 47],
    textureSheet: sheet,
    color: swell('#d7af7b', '#b87647', 0.68),
    render: paint(sprite('smoke_wisp'), 0),
    time: 0.416,
  }),
];
export default defineEffect({
  id: 'celebration/coin_shower',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.686,
  phases: phases(['anticipation', 0.178], ['release', 0.947], ['dissipation', 2.686]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
