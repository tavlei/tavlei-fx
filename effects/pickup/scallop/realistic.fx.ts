// A porcelain pearl sits in a fan of fluted ribs with streams of bubbles curling along its edges.
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#f569b6',
  fire = '#acf8f7';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('seaplate', period, ink, fire, { lean: 12, pan: 41, pitch: 6, scale: 1.234 }),
  ...collect('bubbles', ink, fire, 11, 0.27),
  ...[-1, 1].flatMap((s, i) =>
    puffs(
      'sea_' + i,
      [s * 0.731, -0.274, 0.094],
      0.092,
      period,
      1.667,
      [0.09 * s, 0.796, 0],
      [0.044, 0.178],
      swell(fire, ink),
      paint(sprite('zone_bubble'), 2, 1.433),
      { rate: 13, noise: 0.269 },
    ),
  ),
  ...corona('heart', [0, -0.011, 0.599], period, ink, fire, 0.377),
];
export default defineEffect({
  id: 'pickup/scallop',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 4,
  phases: phases(['loop', 4], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
