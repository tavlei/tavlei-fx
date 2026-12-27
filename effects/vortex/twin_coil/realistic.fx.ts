// Twin helices stitched across the gap by variegated rungs.
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, swell, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 1.6,
  ink = '#197862',
  fire = '#93ffc0';
const emitters: Emitter[] = [
  ...eddy('twin_coil', period, ink, fire, 14, 14, 1, 1.03, 0.032, 0.034),
  ...driftRing(period, 18, 0.695, 0.125, 0.802, 0.821, ink, fire, 2, true),
  part({
    id: 'grit',
    phase: 'loop',
    lifetime: [0.37, 0.831],
    shape: sphere(0.536),
    size: [0.027, 0.108],
    speed: [0.157, 0.613],
    velocity: [0, 0.443, 0],
    gravity: -0.31,
    color: swell(fire, ink),
    render: glow(1.394),
    count: 3,
    rate: 31,
  }),
];
export default defineEffect({
  id: 'vortex/twin_coil',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.58,
  phases: phases(['intro', 0.3], ['loop', 1.9], ['outro', 2.58]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
