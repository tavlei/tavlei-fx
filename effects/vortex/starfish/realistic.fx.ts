// Five curling arms of tide with a pearl riding each crest.
import { cycle16 } from '../../../spec/src/rupture';
import { foot } from '../../../spec/src/habitat';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, solid, flat, phases, part, at, colors } from '../../../spec/src/layers';
const period = 2.2,
  ink = '#4463b8',
  fire = '#bdfafa';
const emitters: Emitter[] = [
  ...eddy('starfish', period, ink, fire, -11, 6, -1, 1.012, 0.117, -0.141),
  ...driftRing(period, 15, 1.089, 0.071, 0.517, 0.174, ink, fire, -1, true),
  ...at(
    [0, -0.793, 0],
    part({
      id: 'halo',
      phase: 'loop',
      size: 3.047,
      lifetime: period,
      textureSheet: cycle16(2),
      color: solid(fire, 0.847),
      render: flat(sprite('seal_tide'), -2, 1.38),
    }),
  ),
  ...foot('basin', period, 2.917, -0.918, '#162038', sprite('pressure_core'), -3, 0.946),
];
export default defineEffect({
  id: 'vortex/starfish',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.18,
  phases: phases(['intro', 0.3], ['loop', 2.5], ['outro', 3.18]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
