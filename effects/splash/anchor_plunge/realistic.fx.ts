// The chain continues down through the centre while the two flukes
// throw out separate fans of water. The shackle is the last point to clear.
import { animate, waters, pool, model, burst, spray, eddy } from '../../../spec/src/waterworks';
import { gradient, fade } from '../../../spec/src/layers';
const hit = 0.437;
export default waters(
  'anchor_plunge',
  1383,
  2.11,
  [
    ...pool('deep', 'impact', [0, 0.039, 0], 3.86, 2),
    ...(
      [
        ['anchor', 0, 15],
        ['shank', 15, 4],
        ['chain', 19, 4],
        ['links', 23, 5],
      ] as const
    ).flatMap(([form, first, frames]) =>
      animate(
        form,
        'impact',
        first / 30,
        frames / 30,
        frames,
        (q) => {
          const t = (first + q * frames) / 30,
            u = t / (28 / 30),
            submerged = Math.max(t - hit, 0);
          const y =
            1.894 - 0.73 * t - 4.702 * Math.min(t, hit) ** 2 - 5.075 * submerged + 1.628 * submerged ** 2;
          return {
            p: [-0.092 + 0.214 * u, y, 0],
            spin: [0, 16 - 12 * u, 8.7 - 16.6 * u],
            opacity: Math.min(1, (1 - u) * 9, u * 14),
          };
        },
        { order: 0 },
      ),
    ),
    ...model('break', 'surge', 'impact', [0, 0.043, 0], 0.741, {
      time: hit + 0.032,
      order: 4,
      hue: gradient([0, '#ffffff', 0], [0.09, '#ffffff', 0.973], [0.52, '#ffffff', 0.97], [1, '#83eaff', 0]),
      curve: [
        [0, 0.235],
        [0.214, 0.876],
        [0.387, 1.041],
        [0.663, 0.91],
        [1, 0.582],
      ],
    }),
    ...burst('right', [0.513, 0.079, 0], 0.491, 0.983, 0.307),
    ...burst('left', [-0.496, 0.074, 0], 0.529, 0.972, -0.267),
    ...spray('wash', [0, 0.097, 0.059], {
      phase: 'impact',
      frames: [0.58, 0.741, 0.876],
      count: 13,
      shape: { type: 'cone', angle: 68, radius: 0.27 },
      speed: [0.51, 2.429],
      life: [0.314, 0.694],
      size: [0.118, 0.393],
      v: [0, 1.47, 0],
      kind: 'froth',
      gravity: 7.146,
      hue: fade('#edffff', '#3dabdf'),
      order: 6,
    }),
    ...eddy('chain', 'impact', [0.048, 0.074, 0], 3.418, 1.023, [0.778, 0.944]),
  ],
  1.088,
);
