// Two fountains of coiled foil cross above the centre and rain down in a curtain of torn paper.
import { nib } from '../../../spec/src/channel';
import { reward, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  bounce,
  drift,
  gradient,
  fade,
  paint,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const colorset = ['#ef387e', '#ff8a14', '#fed528', '#36d4ff', '#574af7', '#33cb68'];
const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s, k) =>
    colorset.flatMap((tint, i) => {
      const origin: Vec3 = [s * 1.219, 0.04, -0.14];
      const angle = s * (16 + i * 7);
      const v: Vec3 = [-s * (1.086 + 0.269 * (i % 4)), 4.87 + 0.176 * (i % 3), 0.38 * Math.sin(i * 1.571)];
      const t = i * 0.074;
      return [
        ...at(
          origin,
          part({
            id: 'ribbon_' + k + '_' + i,
            phase: 'release',
            size: 0.536 + 0.092 * (i % 4),
            rotation3d: [i * 28, -i * 61, angle],
            lifetime: 1.539,
            velocity: v,
            gravity: 7.181,
            collision: { ...bounce, bounce: 0.155 },
            noise: drift(0.164),
            sizeOverLifetime: [
              [0, 0.137],
              [0.243, 0.91],
              [0.51, 1.083],
              [1, 0.616],
            ],
            color: gradient([0, tint, 0.87], [0.67, tint, 1], [1, tint, 0]),
            render: reward('festival_curl', 1, 1.71),
          }),
          t,
        ),
        ...at(
          origin,
          part({
            id: 'paper_' + k + '_' + i,
            phase: 'release',
            size: [0.048, 0.141],
            rotation: [0, 359],
            velocity: v,
            gravity: 7.183,
            collision: bounce,
            speed: [0.14, 0.713],
            shape: sphere(0.082),
            noise: drift(0.431),
            count: 7,
            lifetime: [1.04, 1.606],
            textureSheet: chips,
            color: fade(tint, colorset[(i + 1) % 6]!),
            render: paint(sprite('facet_chips'), 2, 1.29),
          }),
          t,
        ),
      ];
    }),
  ),
  ...[-1, 1].flatMap((side, i) =>
    nib('boom_' + i, [side * 1.233, 0.169, 0], 0.963, 0.497, fade('#fff6ec', '#f17b45')),
  ),
  ...foil('scatter', 'release', [0, 1.498, 0], 1.074, 0.173, 1.339, 38, fade('#fff9de', '#db8ead'), 0.536),
];
export default defineEffect({
  id: 'celebration/streamers',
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
