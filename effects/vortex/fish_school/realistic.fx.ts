// A ring of fish weaving around a column of bubbles, fins trailing the turn.
import { cycle16 } from '../../../spec/src/rupture';
import { foot } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 2,
  ink = '#285c96',
  fire = '#b5ffff';
const emitters: Emitter[] = [
  ...eddy('fish_school', period, ink, fire, -9, 9, -1, 1.046, 0.096, 0.023),
  ...driftRing(period, 23, 0.874, 0.193, 0.653, 0.502, ink, fire, -2, false),
  ...at(
    [0, -0.819, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 2.966,
      lifetime: period,
      textureSheet: cycle16(1),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_tide'), -2, 1.38),
    }),
  ),
  ...foot('basin', period, 2.917, -0.918, '#162038', sprite('pressure_core'), -3, 0.946),
];
export default defineEffect({
  id: 'vortex/fish_school',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.98,
  phases: phases(['intro', 0.3], ['loop', 2.3], ['outro', 2.98]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
