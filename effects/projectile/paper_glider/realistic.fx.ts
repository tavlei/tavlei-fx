// An ivory paper glider banks from wing to wing before its folds scatter like feathers.
import { plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, drift, fade, swell, paint, phases, part, tau, colors } from '../../../spec/src/layers';
const ink = '#a6c2f9',
  fire = '#f7fffc',
  flight = 1.25;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.223, ink, fire),
  ...shot('pigeon', flight, 0.737, (u) => [42 + 37 * Math.sin(tau * u), -9, 13 * Math.cos(tau * u)]),
  ...contrail(flight, ink, fire, 0.084),
  part({
    id: 'pages',
    phase: 'impact',
    size: [0.133, 0.305],
    count: 26,
    lifetime: [0.611, 1.186],
    shape: sphere(0.229),
    rotation: [-132, 167],
    noise: drift(0.447),
    velocity: [-0.118, 0.921, 0.057],
    gravity: 2.413,
    speed: [0.33, 0.899],
    color: light,
    render: paint(sprite('leaf_torn'), 1, 1.41),
  }),
  plume('ash', 'smoke_wisp', swell(fire, ink, 0.723), 1.934, 0.708, 0.027),
];
export default defineEffect({
  id: 'projectile/paper_glider',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.753,
  phases: phases(['anticipation', 0.223], ['travel', 1.473], ['impact', 1.789], ['dissipation', 2.753]),
  motion: { kind: 'homing', height: 0.331 },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
