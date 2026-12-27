// A red compass needle rocks toward the north star. Four cardinal stars flash in sequence when claimed.
import { nib } from '../../../spec/src/channel';
import { corona } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, ring, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#fb5b37',
  fire = '#ffefa6';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('compass', period, ink, fire, { lean: -13, roll: -19, pan: 13, pitch: 17 }),
  ...collect('stars', ink, fire, 4, 0),
  ...ring(4, (a, i) => [
    ...corona('pole_' + i, [0.882 * Math.cos(a), 0.124 + 0.882 * Math.sin(a), 0.053], period, ink, fire, 0.337),
    ...nib('north_' + i, [0.921 * Math.cos(a), 0.137 + 0.921 * Math.sin(a), 0.076], 0.851, 0.442, light, {
      phase: 'proc',
      time: i * 0.093,
    }),
  ]),
];
export default defineEffect({
  id: 'pickup/field_compass',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
