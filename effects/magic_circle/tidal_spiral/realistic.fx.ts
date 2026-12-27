// Three hooked waves circle a pearl. Foam curls toward the centre and rolls back out in pale concentric rings.
import { vortexTrail } from '../../../spec/src/summoning';
import { echoAt } from '../../../spec/src/wayfinding';
import { puffs } from '../../../spec/src/habitat';
import { sealFace, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, streak, phases, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#135ac1',
  fire = '#60faff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('tide', period, ink, fire, { size: 3.516 }),

  ...ring(3, (a, i) =>
    vortexTrail('surf_' + i, 'loop', i / 3, 1.387, 0.193, 0.843, 0.328, 1.541, 0.587, light, {
      time: i * 0.51,
      steps: 17,
      y: -0.677,
      width: 0.122,
    }),
  ),
  ...ring(3, (_, i) => echoAt('wave_' + i, [0, -0.698, 0], 3.114, 1.183, swell('#b8f8ff', '#187bc8'), 'loop', i)),
  ...puffs(
    'foam',
    [0, -0.577, 0],
    0.193,
    period,
    0.862,
    [0.017, 1.64, 0.056],
    [0.048, 0.124],
    fade('#e2fffc', '#2de2ff'),
    streak(0.089, 2, 1.486),
    { rate: 28, count: 4, gravity: 3.729, speed: [0.16, 0.467] },
  ),
  ...corona('pearl', [0, -0.47, 0.078], period, '#14b0e8', '#f2ffff', 0.747),
];
export default defineEffect({
  id: 'magic_circle/tidal_spiral',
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
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
