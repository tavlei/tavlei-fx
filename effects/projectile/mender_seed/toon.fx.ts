// A pair of curled leaves winds round a golden seed. At contact the leaves
// unfold into a rosette. Each shares the same root and has its own birth time.
import { fade, gradient, tau } from '../../../spec/src/layers';
import { body, cel, flash, flecks, launch, pose, seek, shard, wake } from '../../../spec/src/seekers';
const flight = 1.15,
  windup = 0.179;
const t = cel('#116a46', '#80dd32', '#fffcac');
const turn = (u: number) => u * 720 + 10;
export default seek('mender_seed', 'nature', 12602, windup, flight, 0.589, 1.205, [
  ...launch(windup, t, 'leaf', 0.826),
  ...wake(flight, t, 0.146, 0.584),
  body('kernel', flight, 1.013, [0, 3, 8]),
  pose('leaf', flight, 0.932, (u) => [turn(u), 0, 8]),
  pose('leaf', flight, 0.932, (u) => [turn(u) + 180, 0, 8], 3, 'twin_leaf'),
  flecks('pollen', 'travel', 'flare', 0.112, 0, fade(t.high, '#ff9d07'), {
    life: 0.613,
    rate: 21,
    velocity: [-0.366, 0.066, 0],
    spread: 0.31,
  }),
  ...flash(t, 0.912),
  ...Array.from({ length: 7 }, (_, i) => {
    const a = (i * tau) / 7;
    return shard(
      'leaf_out_' + i,
      'leaf',
      [13 * Math.sin(a), 10 * Math.cos(a), (360 * i) / 7],
      0.853,
      1.1,
      [0, 0, 0],
      {
        time: 0.014 + i * 0.025,
        curve: [
          [0, 0.139],
          [0.29, 1],
          [0.52, 0.831],
          [0.73, 0.84],
          [1, 0.011],
        ],
      },
    );
  }),
  flecks(
    'fruit',
    'impact',
    'flare',
    0.466,
    1,
    gradient([0, '#fff8c8', 1], [0.62, '#ffd138', 1], [1, '#f97e18', 0]),
    { time: 0.085, life: 0.829, order: 5 },
  ),
  flecks('seeds', 'impact', 'leaf', 0.163, 13, fade(t.high, t.middle), {
    time: 0.133,
    velocity: [0, 1.096, 0],
    spread: 0.749,
    life: 0.82,
    gravity: 0.19,
  }),
]);
