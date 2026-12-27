// A red die shows each face in a continuous tumble, ending the roll with six paired flares.
import { foil } from '../../../spec/src/rewards';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, solid, paint, phases, part, at, ring, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#f53243',
  fire = '#fff2a8';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('die', period, ink, fire, { lean: 24, roll: 16, pan: 0, spins: 1, pitch: 25, scale: 1.136 }),
  ...collect('coins', ink, fire, 6, 0.332),
  ...ring(6, (a, i) =>
    foil(
      'pips_' + i,
      'loop',
      [0.962 * Math.cos(a), 0.076 + 0.862 * Math.sin(a), -0.143],
      0.043,
      0.223,
      1.044,
      3,
      light,
      0.401 * i,
    ),
  ),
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
  id: 'pickup/lucky_die',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
