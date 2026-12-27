// A gilded burr unfurls a fan of green leaves and a warm seed star on contact.
import { plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, drift, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';
const ink = '#76b81c',
  fire = '#fff669',
  flight = 0.9;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.293, ink, fire),
  ...shot('seed', flight, 0.741, (u) => [211 * u, -11, 37 - 73 * u]),
  ...contrail(flight, ink, fire, 0.135),
  part({
    id: 'leaf',
    phase: 'impact',
    shape: sphere(0.12),
    size: [0.084, 0.27],
    rotation: [-145, 149],
    speed: [0.76, 1.679],
    gravity: 3.74,
    velocity: [-0.197, 1.06, 0.207],
    lifetime: [0.483, 1.133],
    count: 28,
    noise: drift(0.235),
    color: fade('#b7fb59', '#329a23'),
    render: paint(sprite('leaf_torn'), 3, 1.291),
  }),
  detonate('seed', 1.387, 0.635, ink, fire, { mask: 'pit_star' }),
  plume('spores', 'smoke_billow', swell(fire, ink, 0.529), 1.276, 0.977, 0.053),
];
export default defineEffect({
  id: 'projectile/burdock',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.473,
  phases: phases(['anticipation', 0.293], ['travel', 1.193], ['impact', 1.509], ['dissipation', 2.473]),
  motion: { kind: 'arc', height: 0.323 },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
