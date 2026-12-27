// Short meteors cross an indigo star field diagonally. Each one throws a few incandescent fragments ahead of a cool trail.
import { thread } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, part, at, colors } from '../../../spec/src/layers';
const period = 4.656;
const emitters: Emitter[] = [
  ...curtain(
    'night',
    [0, 0.162, -0.287],
    3.946,
    period,
    pulseTone('#172341', '#222d54', 0.937, 0.998),
    'scribe_halo',
    { order: -4, gain: 1.324 },
  ),
  ...curtain(
    'drift',
    [0.016, 0.027, -0.216],
    3.561,
    period,
    pulseTone('#303953', '#364671', 0.723, 0.857),
    'sky_air',
    { turn: 37, cycles: 1, order: -3 },
  ),
  ...airborne('pin', 89, 2.191, 1.364, [0, 0, 0], [0.019, 0.078], swell('#fefdec', '#87a7ff'), glow(1.652, 1), {
    speed: [0, 0.006],
  }),
  ...airborne(
    'big',
    7,
    1.721,
    1.168,
    [0, 0, 0],
    [0.129, 0.37],
    swell('#fefce9', '#9bb8f1'),
    glow(1.69, 2, sprite('sky_sparkle')),
    { speed: 0 },
  ),
  ...Array.from({ length: 6 }, (_, i) => {
    const p: Vec3 = [0.895 + 0.23 * Math.sin(i * 7), 0.581 + 0.417 * Math.cos(i * 5.219), 0.028];
    const t = [0.039, 0.532, 1.163, 2.142, 2.597, 3.749][i]!;
    return [
      ...at(
        p,
        part({
          id: 'meteor_' + i,
          phase: 'loop',
          lifetime: 0.827,
          size: 0.951 + 0.237 * Math.cos(7 * i),
          velocity: [-2.481, -1.592, 0],
          rotation: -147,
          color: swell('#fffad9', '#91c9ff'),
          render: glow(2.063, 4, sprite('sky_comet')),
        }),
        t,
      ),
      ...thread('dust_' + i, p, [p[0] - 1.981, p[1] - 1.263, 0.012], 0.055, 0.819, swell('#f7e1ca', '#74d9ff'), {
        phase: 'loop',
        time: t + 0.058,
        spread: 0.084,
        count: 6,
        stretch: 0.079,
      }),
    ];
  }).flat(),
];
export default defineEffect({
  id: 'weather/shooting_stars',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 4.656,
  phases: phases(['loop', 4.656]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
