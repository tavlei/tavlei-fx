// A glint moves over a turquoise lens and bursts into small iridescent facets on collection.
import { nib } from '../../../spec/src/channel';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#16c4dd',
  fire = '#fcffff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('lens', period, ink, fire, { pan: 34, roll: 7, yaw: -6, lean: 6, pitch: 8 }),
  ...collect('crystals', ink, fire, 8, 1.134),
  ...motePath(
    'gleam_rim',
    period,
    19,
    (a) => [0.139 + 0.51 * Math.sin(a), 0.314 + 0.483 * Math.cos(a), 0.315],
    light,
    0.164,
    0.524,
    'pit_star',
    0.032,
  ),
  ...nib('finder', [0.222, 0.416, 0.112], 1.916, 0.832, light, { phase: 'proc' }),
];
export default defineEffect({
  id: 'pickup/magnifier',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.8,
  phases: phases(['loop', 2.8], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
