// A wind turbine with carved sweeping vanes and an offset laurel.
import { cycle16 } from '../../../spec/src/rupture';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 1.6,
  ink = '#196b76',
  fire = '#ffdd84';
const emitters: Emitter[] = [
  ...eddy('spokes', period, ink, fire, 17, 11, -1, 1.056, 0.072, 0.082),
  ...driftRing(period, 14, 1.234, 0.067, 0.432, 0.231, ink, fire, -1, false),
  ...at(
    [0, -0.746, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 3.159,
      lifetime: period,
      textureSheet: cycle16(2),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_pinion'), -2, 1.38),
    }),
  ),
];
export default defineEffect({
  id: 'vortex/spokes',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.58,
  phases: phases(['intro', 0.3], ['loop', 1.9], ['outro', 2.58]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
