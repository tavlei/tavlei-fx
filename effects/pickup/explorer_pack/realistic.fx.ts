// A two-pocket field bag settles under falling leaves. The clasp blinks and a burst of loose fittings flies out.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#ae6636',
  fire = '#ffe294';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('satchel', period, ink, fire, { roll: 7, lean: 8, pan: 34, yaw: 8, bob: 0.17 }),
  ...collect('coins', ink, fire, 7, 0.143),
  ...puffs(
    'leaves',
    [0.871, 0.841, -0.013],
    0.133,
    period,
    1.394,
    [-0.473, -0.822, 0.062],
    [0.063, 0.168],
    swell('#ecdc77', '#8a842a'),
    paint(sprite('leaf_torn'), 2, 1.422),
    { rate: 9, turn: [-173, 109], noise: 0.477 },
  ),
  ...nib('lock', [0, 0.113, 0.612], 0.857, 0.513, light, { phase: 'proc', time: 0.191 }),
];
export default defineEffect({
  id: 'pickup/explorer_pack',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
