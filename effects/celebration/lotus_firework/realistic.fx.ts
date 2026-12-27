// Five pairs of coral petals unfold around a spray of amber pollen. A second ring skims across the water below.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 0.311, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.182, -0.38], 3.51, 1.969, {
    phase: 'impact',
    tint: '#4c3239',
    gain: 0.914,
    order: -3,
    turn: -1.3,
  }),
  ...ring(6, (a, i) => fuse('in_' + i, radial(a, 1.131, 0.012), apex, 0.397, '#f87d57')),
  ...salute('petal', apex, 0, '#ff5281', 1.053),
  ...ring(10, (a, i) => {
    const h = i % 2 ? 1.832 : 2.411,
      r = i % 2 ? 1.486 : 0.757;
    return [
      ...Array.from({ length: 5 }, (_, j) => {
        const u = j - 2,
          q = radial(a + u * 0.133, r - 0.069 * u * u, h - 0.132 * u * u);
        return [
          ...sparkPath(
            'petal_' + i + '_' + j,
            apex,
            q,
            1.071 - 0.026 * u * u,
            i % 2 ? swell('#ff989c', '#f14484') : swell('#ffdfbf', '#fb4c90'),
            { time: 0.212 * (i % 2), size: j === 2 ? 0.068 : 0.043, tail: 0.851, rise: 0.521 },
          ),
          ...glimmer(
            'dewdrop_' + i + '_' + j,
            q,
            0.962 + (i % 2) * 0.214,
            0.619,
            0.145,
            swell('#fff498', '#ff9c42'),
            2,
          ),
        ];
      }).flat(),
      ...sparkPath('lily_' + i, apex, radial(a, 1.609, 0.038), 0.975, fade('#97fee2', '#1fd783'), {
        time: 0.373,
        size: 0.08,
        rise: 0.226,
        tail: 0.739,
      }),
    ];
  }),
  ...chrysanthemum('pollen', [0, 1.713, 0], {
    n: 25,
    reach: 0.434,
    life: 0.81,
    tint: swell('#ffffac', '#ff8429'),
    opt: { size: 0.047, time: 0.829, rise: 0.161 },
  }),
];
export default defineEffect({
  id: 'celebration/lotus_firework',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.444,
  phases: phases(['anticipation', 0.397], ['impact', 1.619], ['dissipation', 2.444]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
