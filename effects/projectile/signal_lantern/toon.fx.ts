// The lamp moves upright. The silk fringe swings at the attachment,
// then lags to one side as the shells fan out from the point of arrival.
import { fade, gradient, tau } from '../../../spec/src/layers';
import { body, cel, flash, flecks, launch, polar, pose, seek, wake } from '../../../spec/src/seekers';
const flight = 1.15,
  windup = 0.233;
const t = cel('#a2112e', '#ff5522', '#fff183');
export default seek('signal_lantern', 'fire', 12604, windup, flight, 0.732, 1.169, [
  ...launch(windup, t, 'flare', 0.897),
  ...wake(flight, t, 0.138, 0.542),
  body('lantern', flight, 1.057, [6, -9, -3]),
  pose('ribbon', flight, 1.057, (u) => [6, -9, -11 + 12 * Math.sin(tau * (u * 2.795 - 0.04))], 2),
  flecks('cinders', 'travel', 'flare', 0.118, 0, fade('#fff0a2', '#ff6331'), {
    rate: 37,
    life: 0.563,
    velocity: [-0.448, 0.38, 0],
    spread: 0.473,
    gravity: 0.24,
  }),
  ...flash(t, 1.305),
  ...Array.from({ length: 2 }, (_, row) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = ((i + 0.5 * row) * tau) / 10;
      const velocity = polar(a, row ? 0.83 : 1.197);
      velocity[1] += 0.417;
      return flecks(
        'shell_' + row + '_' + i,
        'impact',
        'flare',
        row ? 0.238 : 0.311,
        1,
        row
          ? fade('#fffdb5', '#ffae1c')
          : gradient([0, '#ff5d1f', 1], [0.49, '#ff5520', 1], [1, '#b71324', 0]),
        {
          life: 0.761,
          time: 0.021 + row * 0.133,
          spin: i * 12,
          velocity,
          gravity: 0.192,
          order: 3 + row,
          sizeKeys: [
            [0, 0.094],
            [0.277, 0.69],
            [0.524, 1],
            [0.659, 0.688],
            [0.73, 1.026],
            [1, 0],
          ],
        },
      );
    }),
  ).flat(),
]);
