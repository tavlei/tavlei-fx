// Two layers of lit petals open and close. A moving flower rises out of the inner petals in a gentle stream of pollen.
import { cycling } from '../../../spec/src/momentum';
import { puffs } from '../../../spec/src/habitat';
import { clockwork } from '../../../spec/src/machinery';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, radial, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#d92d72',
  fire = '#ffd398';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('lotus', period, ink, fire, { size: 3.56 }),

  ...puffs(
    'petals',
    [0, -0.523, 0],
    0.503,
    period,
    1.746,
    [0.078, 0.774, 0.057],
    [0.151, 0.368],
    swell('#ffdbbc', '#f35490'),
    paint(sprite('sky_petal'), 2, 1.43),
    { sheet: cycling(11), rate: 16, noise: 0.181, turn: [-178, 174] },
  ),
  ...motePath(
    'nectar',
    period,
    27,
    (a) => radial(a, 0.594 + 0.197 * Math.cos(a * 8), -0.549),
    light,
    0.251,
    0.853,
    'spring_glint',
    0.413,
  ),
  ...clockwork(
    'bloom',
    'water_lily',
    period,
    40,
    (_, a) => ({
      p: [0, -0.574 + 0.146 * Math.sin(a), 0],
      spin: [0, 58 * Math.sin(a), 0],
      size: 0.746 + 0.106 * Math.sin(a),
    }),
    { smooth: true, order: 1 },
  ),
];
export default defineEffect({
  id: 'magic_circle/blossom_wheel',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
