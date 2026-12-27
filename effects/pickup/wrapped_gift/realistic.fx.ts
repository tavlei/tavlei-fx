// A ruby gift bobs on its bow. A white spark travels between the two loops before a golden shower escapes.
import { foil } from '../../../spec/src/rewards';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#eb3748',
  fire = '#ffdb62';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('dice_box', period, ink, fire, { pan: 27, roll: 9, bob: 0.163, lean: 15 }),
  ...collect('coins', ink, fire, 10, 0.218),
  ...motePath(
    'bow',
    period,
    32,
    (a) => [0.429 * Math.sin(a), 0.612 + 0.187 * Math.sin(2 * a), 0.19],
    light,
    0.244,
    0.538,
    'sky_sparkle',
    0.097,
  ),
  ...[-1, 1].flatMap((s, i) =>
    foil('curl_' + i, 'proc', [0.227 * s, 0.49, 0.146], 0.118, 0.266, 0.794, 15, light, 0.127 * i),
  ),
];
export default defineEffect({
  id: 'pickup/wrapped_gift',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.8,
  phases: phases(['loop', 2.8], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
