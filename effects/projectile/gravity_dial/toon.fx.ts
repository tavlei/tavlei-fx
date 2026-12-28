// The three orbital planes turn around the dark core. At contact three
// displaced gems return from fixed world positions to meet at the centre.
import { at, fade, gradient, paint, part, solid, tau } from '../../../spec/src/layers';
import { body, cel, flash, flecks, launch, polar, pose, seek, shard, wake } from '../../../spec/src/seekers';
const flight = 1.1,
  windup = 0.21;
const t = cel('#361c61', '#9853ed', '#ffadf2');
export default seek(
  'gravity_dial',
  'void',
  12606,
  windup,
  flight,
  0.465,
  1.02,
  [
    ...launch(windup, t, 'lens', 0.818),
    ...wake(flight, t, 0.202, 0.41),
    body('singularity', flight, 1.007, [4, 0, 0]),
    pose('dial', flight, 1.126, (u) => [29 * Math.cos(tau * u), 43 * Math.sin(tau * u), 279 * u], 4),
    flecks('matter', 'travel', 'flare', 0.113, 0, fade(t.high, t.middle), {
      rate: 22,
      spread: 0.701,
      life: 0.411,
    }),
    part({
      id: 'sink',
      phase: 'impact',
      size: 1.08,
      lifetime: 0.648,
      color: solid('#281041'),
      sizeOverLifetime: [
        [0, 0.34],
        [0.214, 0.87],
        [0.745, 0.514],
        [1, 0],
      ],
      render: paint('disc', -1),
    }),
    flecks(
      'field',
      'impact',
      'lens',
      1.83,
      1,
      gradient([0, t.high, 0.85], [0.68, t.middle, 1], [1, t.ink, 0]),
      {
        life: 0.673,
        sizeKeys: [
          [0, 0.189],
          [0.143, 1],
          [0.496, 0.764],
          [1, 0.025],
        ],
        spin: 19,
      },
    ),
    ...Array.from({ length: 3 }, (_, i) => {
      const a = (i * tau) / 3 + 0.35;
      return at(
        polar(a, 0.774),
        shard('satellite_' + i, 'facet', [0, 12, 26 + i * 120], 0.52, 1.63, polar(a, -1.63), {
          curve: [
            [0, 0.013],
            [0.24, 1.18],
            [0.761, 0.72],
            [1, 0.08],
          ],
          order: 3,
        }),
      );
    }).flat(),
    ...flash(t, 1.046, 0.452),
    flecks('dust', 'impact', 'flare', 0.114, 13, fade(t.high, t.middle), {
      time: 0.468,
      life: 0.508,
      spread: 1.157,
    }),
  ],
  0.59,
);
