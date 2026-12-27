// A brass auger spirals into a plate and spits heated metal along the entry line.
import { stamp, plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, swell, streak, phases, part, tau, colors } from '../../../spec/src/layers';
const ink = '#ff6623',
  fire = '#ffe69a',
  flight = 0.8;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.303, ink, fire),
  ...shot('drill', flight, 0.639, (u) => [793 * u, 6, 1.633 * Math.sin(tau * 3 * u)]),
  ...contrail(flight, ink, fire, 0.266),
  stamp('scar', 'pit_metal', 1.377, light, 1.248),
  part({
    id: 'drill',
    phase: 'impact',
    rate: 34,
    bursts: [
      { time: 0, count: 21 },
      { time: 0.16, count: 16 },
    ],
    size: [0.042, 0.106],
    lifetime: [0.29, 0.584],
    aim: true,
    shape: sphere(0.147),
    velocity: [-1.493, 0.434, 0.128],
    speed: [0.839, 2.26],
    color: light,
    render: streak(0.137, 2, 1.481),
  }),
  plume('burn', 'smoke_wisp', swell(fire, '#7c4d42'), 0.956, 1.037, 0.072, [-0.551, 0.783, 0.043]),
];
export default defineEffect({
  id: 'projectile/brass_auger',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.383,
  phases: phases(['anticipation', 0.303], ['travel', 1.103], ['impact', 1.419], ['dissipation', 2.383]),
  motion: { kind: 'straight' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
