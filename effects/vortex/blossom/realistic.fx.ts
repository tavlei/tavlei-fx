// Double flower of inward-rolled petals caught by a rotating updraft.
import { cycle16 } from '../../../spec/src/rupture';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#ba4064',
  fire = '#ffdabf';
const emitters: Emitter[] = [
  ...eddy('blossom', period, ink, fire, -12, 8, -1, 1.156, 0.087, -0.095),
  ...driftRing(period, 23, 1.153, 0.144, 0.461, 0.313, ink, fire, 1, true),
  ...at(
    [0, -0.827, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 3.191,
      lifetime: period,
      textureSheet: cycle16(1),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_lotus'), -2, 1.38),
    }),
  ),
];
export default defineEffect({
  id: 'vortex/blossom',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.98,
  phases: phases(['intro', 0.3], ['loop', 3.3], ['outro', 3.98]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
