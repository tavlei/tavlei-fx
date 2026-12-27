// Four spirals of festival silk with long tails fluttering away from a mast.
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, swell, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#3f98af',
  fire = '#fbf7ac';
const emitters: Emitter[] = [
  ...eddy('maypole', period, ink, fire, 6, 7, 1, 1.113, 0.073, -0.034),
  ...driftRing(period, 24, 0.925, -0.131, 0.618, 0.572, ink, fire, 1, true),
  part({
    id: 'grit',
    phase: 'loop',
    lifetime: [0.37, 0.831],
    shape: sphere(0.913),
    size: [0.027, 0.121],
    speed: [0.157, 0.886],
    velocity: [0, 0.443, 0],
    gravity: 2.324,
    color: swell(fire, ink),
    render: glow(1.394),
    count: 3,
    rate: 42,
  }),
];
export default defineEffect({
  id: 'vortex/maypole',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.78,
  phases: phases(['intro', 0.3], ['loop', 3.1], ['outro', 3.78]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
