// A blue steel horseshoe attracts seven glints. Brass sparks fly from the studded rim at pickup.
import { thread, nib } from '../../../spec/src/channel';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, solid, paint, phases, part, at, ring, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#547fdb',
  fire = '#ffdc88';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('horseshoe', period, ink, fire, { pan: 26, roll: -9, lean: 4, pitch: 15, scale: 1.188 }),
  ...collect('coins', ink, fire, 7, 0.097),
  ...ring(7, (a, i) =>
    thread(
      'pull_' + i,
      [1.137 * Math.cos(a), 0.103 + 1.07 * Math.sin(a), 0.032],
      [0.552 * Math.cos(a), 0.073 + 0.557 * Math.sin(a), 0.126],
      0.084,
      0.593,
      light,
      { phase: 'loop', time: 0.39 * i, count: 4, rise: 0.104, spread: 0.086 },
    ),
  ),
  ...nib('struck', [0, -0.406, 0.172], 0.796, 0.513, light, { phase: 'proc' }),
  ...at(
    [0, 0.125, -0.437],
    part({
      id: 'backing',
      phase: 'loop',
      size: 1.822,
      lifetime: period,
      color: solid('#1b1c37', 0.644),
      render: paint(sprite('seal_enamel'), -2, 1.067),
    }),
  ),
];
export default defineEffect({
  id: 'pickup/lucky_shoe',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
