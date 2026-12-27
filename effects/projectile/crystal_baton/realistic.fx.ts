// A double crystal baton traces a violet curve. Two green stars race away from the point of contact.
import { plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, swell, glow, phases, part, tau, colors } from '../../../spec/src/layers';
const ink = '#9461fb',
  fire = '#efd9ff',
  flight = 1;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.286, ink, fire),
  ...shot('baton', flight, 0.688, (u) => [-21, 28 * Math.sin(tau * u), 609 * u]),
  ...contrail(flight, ink, fire, 0.185),
  ...[-1, 1].map((s, i) =>
    detonate('split_' + i, 1.18, 0.691, '#1ed4bd', '#e7ffe8', { rise: [s * 0.676, 0.725, 0.068], turn: 27 * s }),
  ),
  part({
    id: 'embers',
    phase: 'impact',
    count: 35,
    shape: sphere(0.093),
    speed: [0.632, 1.28],
    velocity: [-0.111, 0.165, 0.034],
    lifetime: [0.391, 0.799],
    gravity: 2.144,
    size: [0.067, 0.154],
    color: light,
    render: glow(1.514, 3, sprite('sky_sparkle')),
  }),
  plume('veil', 'smoke_wisp', swell(fire, ink), 1.712, 1.09, 0.097),
];
export default defineEffect({
  id: 'projectile/crystal_baton',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.566,
  phases: phases(['anticipation', 0.286], ['travel', 1.286], ['impact', 1.602], ['dissipation', 2.566]),
  motion: { kind: 'homing', height: 0.613 },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
