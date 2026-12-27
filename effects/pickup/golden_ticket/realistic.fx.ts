// A foil ticket rocks on the diagonal. A white sheen runs across the punch marks and a small star rises from the centre.
import { nib } from '../../../spec/src/channel';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#f4a235',
  fire = '#fffc99';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('ticket', period, ink, fire, { lean: -4, roll: 21, pan: 18, pitch: 24, scale: 1.161 }),
  ...collect('stars', ink, fire, 5, 0.296),
  ...motePath(
    'scan',
    period,
    28,
    (a, u) => [1.497 * u - 0.75, 0.127 + 0.541 * (u - 0.5) + 0.123 * Math.sin(3 * a), 0.274],
    light,
    0.259,
    0.476,
    'optic_lens',
    0.016,
  ),
  ...nib('seal', [0, 0.116, 0.281], 1.387, 0.679, light, { phase: 'proc', texture: sprite('pit_star') }),
];
export default defineEffect({
  id: 'pickup/golden_ticket',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.8,
  phases: phases(['loop', 2.8], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
