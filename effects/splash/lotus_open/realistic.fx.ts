// Each petal opens about its own hinge in two overlapping waves.
// Convert radial heading followed by local tilt into FXIR's XYZ angles.
import { animate, model, waters, pool, spray, eddy } from '../../../spec/src/waterworks';
import { gradient, ring } from '../../../spec/src/layers';
import type { Vec3 } from '../../../spec/src/fxir';
const white = '#ffffff';
const hold = gradient([0, white, 0], [0.124, white, 1], [0.823, white, 1], [1, white, 0]);
const blades = ring(
  8,
  (a, i) => {
    const inner = i % 2 === 1,
      reach = inner ? 0.889 : 1.192;
    const start = inner ? 0.636 : 0.311;
    const time = 0.85;
    const p: Vec3 = [0.087 * Math.sin(a), 0.156, 0.087 * Math.cos(a)];
    function bloom(u: number) {
      const v = 0.5 - 0.5 * Math.cos(u * Math.PI),
        r = 0.038 + v * (inner ? 0.621 : 1.041);
      const { sin, cos, atan2, asin } = Math;
      const toDegrees = 180 / Math.PI;
      const spin: Vec3 = [
        atan2(sin(r), cos(a) * cos(r)) * toDegrees,
        asin(sin(a) * cos(r)) * toDegrees,
        -atan2(sin(a) * sin(r), cos(a)) * toDegrees,
      ];
      return { p, spin, size: reach * (0.592 + 0.408 * v), opacity: Math.min(1, u * 6) };
    }
    const end = bloom(1),
      t = start + time;
    return [
      ...animate('petal', 'impact', start, time, 17, bloom, {
        id: 'petal_' + i,
        order: Math.cos(a) > 0.02 ? 4 : 2,
      }),
      ...model('fold_' + i, 'petal', 'impact', p, 2.756 - t, {
        spin: end.spin,
        size: end.size,
        time: t,
        order: Math.cos(a) > 0.02 ? 4 : 2,
        hue: gradient([0, white, 1], [1 - 0.391 / (2.756 - t), white, 1], [1, white, 0]),
      }),
      ...spray('dew_' + i, [0.726 * reach * Math.sin(a), 0.826, 0.726 * reach * Math.cos(a)], {
        phase: 'impact',
        frames: [t - 0.114],
        v: [1.017 * Math.sin(a), 0.49, 1.017 * Math.cos(a)],
        life: [0.332, 0.508],
        count: 3,
        speed: [0.021, 0.471],
        size: [0.042, 0.1],
        order: 6,
      }),
    ];
  },
  0.0625,
);
export default waters(
  'lotus_open',
  1391,
  2.862,
  [
    ...pool('pond', 'impact', [0, 0.019, 0], 3.726, 2.777),
    ...model('rosette', 'pads', 'impact', [0, 0.046, 0], 2.757, {
      order: 2,
      hue: hold,
      curve: [
        [0, 0.31],
        [0.161, 1.047],
        [1, 1.12],
      ],
    }),
    ...model('seeds', 'pollen', 'impact', [0, 0.176, 0], 2.422, {
      time: 0.301,
      size: 1.173,
      hue: hold,
      order: 3,
      curve: [
        [0, 0.048],
        [0.37, 0.886],
        [0.528, 1.134],
        [1, 1.004],
      ],
    }),
    ...blades,
    ...eddy('wake', 'impact', [0, 0.039, 0], 3.017, 1.31, [0.111, 0.37], 0.82, 1),
    ...eddy('dew', 'impact', [0, 0.034, 0], 3.184, 0.95, [1.373, 1.632], 0.83, 1),
  ],
  1.763,
);
