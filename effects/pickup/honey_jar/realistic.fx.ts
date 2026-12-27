// A golden jar attracts a looping trail of tiny lights. Amber drops jump from the lid when picked up.
import { nib } from '../../../spec/src/channel';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#f59120',
  fire = '#fff682';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('honey', period, ink, fire, { lean: 12, roll: 5, yaw: 4, pan: 30, scale: 1.24 }),
  ...collect('mist', ink, fire, 6, 0.536),
  ...motePath(
    'bee',
    period,
    40,
    (a) => [0.921 * Math.sin(a), 0.46 + 0.324 * Math.sin(2 * a), 0.391 * Math.cos(a)],
    light,
    0.178,
    0.519,
    'sky_sparkle',
    -0.029,
  ),
  ...nib('jar', [0.174, 0.572, 0.157], 0.561, 0.434, light, { phase: 'proc' }),
];
export default defineEffect({
  id: 'pickup/honey_jar',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
