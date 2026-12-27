// Orbiting clock with a broken dial, twelve marks and two curved hands.
import { cycle16 } from '../../../spec/src/rupture';
import { foot } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#b14b36',
  fire = '#fed182';
const emitters: Emitter[] = [
  ...eddy('clockface', period, ink, fire, -19, 12, -1, 0.996, 0.071, 0.09),
  ...driftRing(period, 24, 1.113, 0.093, 0.547, 0.599, ink, fire, 1, true),
  ...at(
    [0, -0.827, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 2.642,
      lifetime: period,
      textureSheet: cycle16(2),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_cogs'), -2, 1.38),
    }),
  ),
  ...foot('basin', period, 2.917, -0.918, '#162038', sprite('pressure_core'), -3, 0.946),
];
export default defineEffect({
  id: 'vortex/clockface',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 4.18,
  phases: phases(['intro', 0.3], ['loop', 3.5], ['outro', 4.18]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
