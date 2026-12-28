// The bearing at the shoulder is shared by both meshes. Draw the far wing
// behind the fuselage and tuck both wings close before the gear escapes.
import { fade, gradient, tau } from '../../../spec/src/layers';
import { body, cel, flash, flecks, launch, pose, seek, wake } from '../../../spec/src/seekers';
const flight = 1,
  windup = 0.17;
const t = cel('#175366', '#27dbd2', '#fff4a5');
const beat = (u: number) => 32 * Math.sin(u * tau * 3.25) * (1 - u * u * u);
export default seek('clockwork_swift', 'tech', 12601, windup, flight, 0.39, 0.95, [
  ...launch(windup, t, 'gear', 0.776),
  ...wake(flight, t, 0.166, 0.38),
  body('swift', flight, 1.02, [0, 0, 1]),
  pose('swift_near', flight, 1.02, (u) => [32 - beat(u), 0, 1], 4),
  pose('swift_far', flight, 1.02, (u) => [32 + beat(u), 0, 1], 2),
  flecks('vanes', 'travel', 'plume', 0.192, 0, fade('#fffbb3', '#d99028'), {
    life: 0.44,
    rate: 17,
    velocity: [-0.574, -0.073, 0],
    spread: 0.38,
    spin: 61,
    gravity: 0.08,
  }),
  ...flash(t, 1.13),
  flecks(
    'pinion',
    'impact',
    'gear',
    0.816,
    1,
    gradient([0, '#e98711', 1], [0.4, '#ffcf4d', 1], [0.91, '#fc8254', 1], [1, '#e96238', 0]),
    {
      life: 0.723,
      velocity: [-0.51, 1.719, 0.041],
      gravity: 0.57,
      spin: 24,
      order: 3,
    },
  ),
  flecks('spark', 'impact', 'flare', 0.21, 14, fade(t.high, t.middle), { spread: 1.38, life: 0.55 }),
  flecks('feathers', 'impact', 'plume', 0.296, 7, fade(t.middle, t.ink), {
    time: 0.071,
    spread: 1.21,
    life: 0.665,
    gravity: 0.23,
  }),
]);
