// Nine bright feathers spiral around an open centre. Two updrafts comb the outer rim into light wisps that lift away in opposite directions.
import { cycling } from '../../../spec/src/momentum';
import { vortexTrail } from '../../../spec/src/summoning';
import { puffs } from '../../../spec/src/habitat';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#138688',
  fire = '#5cffe7';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('pinion', period, ink, fire, { size: 3.502 }),

  ...ring(2, (a, i) =>
    vortexTrail('wind_' + i, 'loop', 0.5 * i, 0.781, 1.249, -1.273, 1.331, 1.872, 0.679, light, {
      time: i * 0.956,
      steps: 25,
      width: 0.079,
      y: -0.663,
    }),
  ),
  ...motePath(
    'arc',
    period,
    37,
    (a) => radial(-a, 1.157, -0.531 + 0.238 * Math.cos(3 * a)),
    swell(fire, ink),
    0.291,
    0.717,
    'leaf_torn',
    0.606,
  ),
  ...puffs(
    'air',
    [0, -0.421, 0],
    0.422,
    period,
    1.352,
    [0.231, 0.716, 0.084],
    [0.096, 0.241],
    swell('#ccfff0', '#177daf'),
    paint(sprite('sky_petal'), 2, 1.578),
    { rate: 16, noise: 0.236, sheet: cycling(12), turn: [-165, 156] },
  ),
];
export default defineEffect({
  id: 'magic_circle/feather_vortex',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
