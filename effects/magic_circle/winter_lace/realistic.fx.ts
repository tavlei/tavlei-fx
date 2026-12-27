// An ice crystal turns above a bank of blue mist. Points appear in alternating pairs and loose snow drifts between the branches.
import { nib } from '../../../spec/src/channel';
import { foot, puffs } from '../../../spec/src/habitat';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#237ccf',
  fire = '#b8fbff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('rime', period, ink, fire, { vertical: true, size: 3.263, cycles: 2 }),

  ...ring(6, (a, i) =>
    nib('frost_' + i, [1.319 * Math.cos(a), 0.244 + 1.319 * Math.sin(a), 0.082], 0.847, 0.882, light, {
      phase: 'loop',
      time: 0.49 * i,
      texture: sprite('sky_sparkle'),
    }),
  ),
  ...puffs(
    'snow',
    [0, 1.338, 0],
    0.847,
    period,
    1.779,
    [0.118, -0.883, 0.058],
    [0.069, 0.181],
    swell('#fcfeff', '#81c3ec'),
    paint(sprite('snow_flake'), 2, 1.512),
    { rate: 19, count: 2, speed: [0.057, 0.21], noise: 0.139 },
  ),
  ...motePath(
    'glaze',
    period,
    27,
    (a) => [0.69 * Math.cos(-a), 0.236 + 0.69 * Math.sin(-a), 0.184],
    light,
    0.237,
    0.554,
  ),
  ...foot('bed', period, 2.61, -0.881, '#3a6aa2', sprite('gate_silt')),
];
export default defineEffect({
  id: 'magic_circle/winter_lace',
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
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
