// Interleaved iron links orbiting in a tilted band studded with hot rivets.
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, swell, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 2,
  ink = '#424d73',
  fire = '#9ef2ff';
const emitters: Emitter[] = [
  ...eddy('chains', period, ink, fire, 19, 6, -1, 1.064, 0.108, 0.092),
  ...driftRing(period, 24, 1.053, 0.011, 0.734, 0.512, ink, fire, 1, true),
  part({
    id: 'grit',
    phase: 'loop',
    lifetime: [0.37, 0.831],
    shape: sphere(0.416),
    size: [0.027, 0.089],
    speed: [0.157, 1.113],
    velocity: [0, 0.443, 0],
    gravity: 1.07,
    color: swell(fire, ink),
    render: glow(1.394),
    count: 3,
    rate: 37,
  }),
];
export default defineEffect({
  id: 'vortex/chains',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.98,
  phases: phases(['intro', 0.3], ['loop', 2.3], ['outro', 2.98]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
