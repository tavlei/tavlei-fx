// Five angled archways threaded with gold winding into a cage.
import { cycle16 } from '../../../spec/src/rupture';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#296861',
  fire = '#ffdb57';
const emitters: Emitter[] = [
  ...eddy('ribbon_cage', period, ink, fire, 4, 2, -1, 1, 0.048, -0.021),
  ...driftRing(period, 20, 0.738, 0.053, 0.596, 0.743, ink, fire, -2, true),
  ...at(
    [0, -0.836, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 2.519,
      lifetime: period,
      textureSheet: cycle16(1),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_prism'), -2, 1.38),
    }),
  ),
];
export default defineEffect({
  id: 'vortex/ribbon_cage',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.38,
  phases: phases(['intro', 0.3], ['loop', 2.7], ['outro', 3.38]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
