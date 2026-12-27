// A loose ring of seconds clicks round a blue pocket watch. The dial splits into twelve bright spokes when picked up.
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#549cff',
  fire = '#dbffff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('watch', period, ink, fire, { pan: 12, roll: -6, bob: 0.076 }),
  ...collect('stars', ink, fire, 12, 0),
  ...motePath(
    'tick',
    period,
    24,
    (a) => [0.91 * Math.sin(a), 0.051 + 0.91 * Math.cos(a), 0.13],
    light,
    0.146,
    0.487,
    'sky_sparkle',
    0,
  ),
];
export default defineEffect({
  id: 'pickup/pocket_watch',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
