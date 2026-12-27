// A ceramic ship flask travels through a spiralling current of bubbles. Collecting it frees a crest of sea spray.
import { foil } from '../../../spec/src/rewards';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#3069e7',
  fire = '#a6fff6';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('sail', period, ink, fire, { roll: -22, lean: 9, pan: 19, pitch: 13, scale: 1.188 }),
  ...collect('bubbles', ink, fire, 6, 0.849),
  ...puffs(
    'bubbles',
    [-0.743, 0.314, 0.148],
    0.13,
    period,
    1.418,
    [-0.147, 0.597, 0.091],
    [0.055, 0.231],
    swell(fire, ink),
    paint(sprite('zone_bubble'), 2, 1.592),
    { rate: 17, speed: [0.132, 0.359], noise: 0.312 },
  ),
  ...foil('foam', 'proc', [0, -0.071, 0.27], 0.352, 0.249, 0.704, 19, light, 0.246),
  ...at(
    [0, 0.125, -0.437],
    part({
      id: 'backing',
      phase: 'loop',
      size: 1.633,
      lifetime: period,
      color: solid('#1b1c37', 0.644),
      render: paint(sprite('seal_enamel'), -2, 1.067),
    }),
  ),
];
export default defineEffect({
  id: 'pickup/sea_message',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
