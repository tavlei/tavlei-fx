// The clear sheet curls over at its apex and breaks into droplets at the rim.
import { fixture, model, pool, spray, times, waters, eddy } from '../../../spec/src/waterworks';
import { ring, solid } from '../../../spec/src/layers';
const period = 2;
export default waters('umbrella_jet', 1357, period, [
  ...fixture('stem', period, 3.59),
  ...pool('basin', 'loop', [0, 0.343, 0], 2.809, period),
  ...model('veil', 'canopy', 'loop', [0, 0, 0], period + 0.0001, {
    order: 2,
    hue: solid('#ffffff', 0.535),
    fps: 16,
  }),
  ...ring(23, (a, i) => {
    const d =
      0.034 * Math.sin(7 * a + 3.8) + 0.021 * Math.sin(17 * a - 2.01) + 0.013 * Math.sin(27 * a + 2.373);
    const r = 1.157 + d,
      x = Math.cos(a),
      z = Math.sin(a);
    const h = 0.879 + 2 * d - 0.134 * (0.5 + 0.5 * Math.cos(17 * a)) ** 4;
    return spray('fringe_' + i, [r * x, h, r * z], {
      frames: times(17, period, (i * 0.051) % 0.1),
      size: [0.022, 0.069],
      kind: 'bead',
      stretch: 0.033,
      v: [0.491 * x, -2.178, 0.491 * z],
      speed: [0.015, 0.281],
      life: [0.12, 0.222],
      order: z < 0 ? 1 : 5,
      count: 2,
    });
  }),
  ...ring(12, (a, i) =>
    spray('bubbles_' + i, [1.19 * Math.cos(a), 0.374, 1.19 * Math.sin(a)], {
      frames: times(10, period, (i * 0.018) % 0.185),
      life: [0.186, 0.277],
      spread: 0.087,
      count: 3,
      v: [0, 0.777, 0],
      speed: [0.242, 0.878],
      size: [0.023, 0.064],
      order: 5,
    }),
  ),
  ...eddy('circles', 'loop', [0, 0.366, 0], 2.976, 1.089, times(4, period)),
]);
