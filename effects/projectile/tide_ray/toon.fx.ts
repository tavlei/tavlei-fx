// The ray banks through its arc. A pair of slow downstrokes pulls the
// near and far fin through the water in opposite local rotations.
import { fade, tau } from '../../../spec/src/layers';
import { body, cel, flash, flecks, launch, polar, pose, seek, wake } from '../../../spec/src/seekers';
const flight = 1.25,
  windup = 0.186;
const t = cel('#0d397c', '#12cce9', '#c3faff');
const stroke = (u: number) => Math.sin(tau * (1.83 * u + 0.135)) * 26;
const bank = (u: number) => 37 + 11 * Math.sin(tau * (u - 0.15));
export default seek('tide_ray', 'water', 12603, windup, flight, 0.395, 1.077, [
  ...launch(windup, t, 'lens', 0.898),
  ...wake(flight, t, 0.269, 0.471),
  body('ray', flight, 1.116, [11, -4, 3]),
  pose('ray_far', flight, 1.116, (u) => [bank(u) + stroke(u), -4, 3], 2),
  pose('ray_near', flight, 1.116, (u) => [bank(u) - stroke(u), -4, 3], 4),
  flecks('bubbles', 'travel', 'drop', 0.143, 0, fade(t.high, t.middle), {
    rate: 21,
    velocity: [-0.53, -0.375, 0],
    spread: 0.348,
    gravity: 0.13,
    life: 0.491,
    spin: 36,
  }),
  ...flash(t, 0.905),
  ...Array.from({ length: 12 }, (_, i) => {
    const a = (i * tau) / 12;
    const speed = polar(a, i % 2 ? 0.941 : 1.214);
    speed[1] += 0.633;
    return flecks('crown_' + i, 'impact', 'drop', i % 2 ? 0.241 : 0.284, 1, fade(t.high, t.middle), {
      spin: 90 - i * 30,
      velocity: speed,
      gravity: 0.274,
      life: 0.754,
    });
  }),
  flecks('ripples', 'impact', 'lens', 1.592, 1, fade(t.high, t.middle), {
    life: 0.657,
    spin: 33,
    sizeKeys: [
      [0, 0.086],
      [0.37, 0.743],
      [1, 1.18],
    ],
  }),
]);
