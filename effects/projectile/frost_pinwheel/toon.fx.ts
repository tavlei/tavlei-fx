// Six curved blades accelerate together, then separate into radial splinters.
import { fade, tau } from '../../../spec/src/layers';
import { cel, flash, flecks, launch, polar, pose, seek, shard, wake } from '../../../spec/src/seekers';
const flight = 0.95,
  windup = 0.171;
const t = cel('#3528bc', '#689dff', '#b9ffff');
export default seek('frost_pinwheel', 'ice', 12605, windup, flight, 0.294, 0.992, [
  ...launch(windup, t, 'lens', 1.072),
  ...wake(flight, t, 0.22, 0.523),
  pose('flake', flight, 1.047, (u) => [15 + 11 * Math.sin(tau * u), -11, -183 * u - 201 * u * u]),
  flecks('chips', 'travel', 'flare', 0.157, 0, fade(t.high, t.middle), {
    rate: 34,
    life: 0.37,
    velocity: [-0.498, 0.103, 0],
    spread: 0.755,
  }),
  ...flash(t, 1.129),
  ...Array.from({ length: 6 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 3;
    return shard('blade_' + i, 'shard', [5, 17, i * 60 - 65], 0.673, 0.97, polar(a, 1.27), {
      time: 0.021,
      gravity: 0.076,
      curve: [
        [0, 0.669],
        [0.32, 1.23],
        [0.74, 0.84],
        [1, 0.02],
      ],
    });
  }),
  flecks('glints', 'impact', 'flare', 0.209, 9, fade('#ffffff', t.middle), { spread: 1.195, life: 0.642 }),
  flecks('cut', 'impact', 'lens', 1.605, 1, fade(t.high, t.middle), {
    spin: 0,
    life: 0.572,
    sizeKeys: [
      [0, 0.081],
      [0.374, 0.983],
      [1, 1.263],
    ],
  }),
]);
