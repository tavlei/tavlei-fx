// A nest of hooked thorns running around a crooked green stem.
import { cycle16 } from '../../../spec/src/rupture';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 1.8,
  ink = '#2b6424',
  fire = '#dafa71';
const emitters: Emitter[] = [
  ...eddy('thornwheel', period, ink, fire, -15, 7, -1, 1.121, 0.028, 0.032),
  ...driftRing(period, 17, 0.872, 0.091, 0.817, 0.734, ink, fire, -1, false),
  ...at(
    [0, -0.867, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 2.877,
      lifetime: period,
      textureSheet: cycle16(1),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_briar'), -2, 1.38),
    }),
  ),
];
export default defineEffect({
  id: 'vortex/thornwheel',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.78,
  phases: phases(['intro', 0.3], ['loop', 2.1], ['outro', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
