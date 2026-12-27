// Alternating inward and outward hooked scythes turning on one axle.
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, swell, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 1.6,
  ink = '#586880',
  fire = '#fbd896';
const emitters: Emitter[] = [
  ...eddy('razor', period, ink, fire, 9, 5, 1, 1.031, 0.054, -0.011),
  ...driftRing(period, 16, 1.133, 0.152, 0.493, 0.432, ink, fire, 2, true),
  part({
    id: 'grit',
    phase: 'loop',
    lifetime: [0.37, 0.831],
    shape: sphere(0.556),
    size: [0.027, 0.1],
    speed: [0.157, 1.056],
    velocity: [0, 0.443, 0],
    gravity: 1.07,
    color: swell(fire, ink),
    render: glow(1.394),
    count: 3,
    rate: 41,
  }),
];
export default defineEffect({
  id: 'vortex/razor',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.58,
  phases: phases(['intro', 0.3], ['loop', 1.9], ['outro', 2.58]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
