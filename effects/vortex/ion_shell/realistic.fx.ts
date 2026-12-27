// Four charged particle orbits with gold electrons on offset axes.
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, swell, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#4557bf',
  fire = '#a7eeff';
const emitters: Emitter[] = [
  ...eddy('ion_shell', period, ink, fire, 11, 23, 1, 1.049, 0.058, 0.196),
  ...driftRing(period, 13, 1.197, 0.058, 0.379, 0.642, ink, fire, 1, true),
  part({
    id: 'grit',
    phase: 'loop',
    lifetime: [0.37, 0.831],
    shape: sphere(0.862),
    size: [0.027, 0.131],
    speed: [0.157, 0.741],
    velocity: [0, 0.443, 0],
    gravity: -0.12,
    color: swell(fire, ink),
    render: glow(1.394),
    count: 3,
    rate: 35,
  }),
];
export default defineEffect({
  id: 'vortex/ion_shell',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.38,
  phases: phases(['intro', 0.3], ['loop', 2.7], ['outro', 3.38]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
