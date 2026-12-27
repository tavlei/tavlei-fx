// A shoal scatters under underwater sunshafts. Bubbles escape between coral and a fan of shells.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#32abef',
  fire = '#97ffdb';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('abyss', period, ink, fire, 1.22, 0.18),
  ...[-1, 1].flatMap((s, i) =>
    puffs(
      'bubbles_' + i,
      [0.681 * s, -0.57, 0.236],
      0.123,
      period,
      1.79,
      [0.12 * s, 0.931, 0.031],
      [0.062, 0.211],
      swell(fire, ink),
      paint(sprite('zone_bubble'), 3, 1.344),
      { rate: 13, noise: 0.264, start: i * 0.327 },
    ),
  ),
  ...corona('pearl', [0, -0.71, 0.386], period, ink, fire, 0.72),
  ...nib('flash', [-0.77, 0.642, 0.27], 0.503, 0.693, light, { phase: 'loop', time: 1.376 }),
];
export default defineEffect({
  id: 'portal/coral_window',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.789,
  phases: phases(['loop', 3], ['outro', 3.789]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
