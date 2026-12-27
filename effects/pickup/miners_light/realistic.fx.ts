// A hurricane lantern sways on its handle. A thin chimney of sparks opens when the player takes the light.
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#ff7627',
  fire = '#fff8a3';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('lantern', period, ink, fire, { pan: 17, roll: -12, lean: 1, pitch: 12 }),
  ...collect('cinders', ink, fire, 7, 0.269),
  ...corona('wick', [0, 0.033, 0.307], period, ink, fire, 0.878),
  ...puffs(
    'embers',
    [0, 0.718, -0.046],
    0.061,
    period,
    0.919,
    [0.177, 0.954, 0.098],
    [0.041, 0.113],
    light,
    glow(1.592, 3),
    { rate: 15, noise: 0.387 },
  ),
];
export default defineEffect({
  id: 'pickup/miners_light',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.8,
  phases: phases(['loop', 2.8], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
