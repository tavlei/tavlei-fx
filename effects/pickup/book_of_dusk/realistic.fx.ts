// A clasped purple field guide sheds dark smoke. A jade flash draws out the last of the haze on collection.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#8e3cea',
  fire = '#ffafee';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('tome', period, ink, fire, { roll: -12, pan: 26, lean: 14, yaw: -21, scale: 0.999 }),
  ...collect('stars', ink, fire, 13, 0.225),
  ...puffs(
    'smoke',
    [0, -0.281, -0.279],
    0.332,
    period,
    1.213,
    [0.086, 0.777, -0.024],
    [0.443, 0.931],
    swell('#c480ff', '#553192'),
    paint(sprite('smoke_wisp'), -1, 1.193),
    { rate: 13, noise: 0.229, sheet },
  ),
  ...nib('lock', [0.092, 0.084, 0.229], 1.41, 0.537, fade('#c2fff9', '#32ffb3'), { phase: 'proc' }),
];
export default defineEffect({
  id: 'pickup/book_of_dusk',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
