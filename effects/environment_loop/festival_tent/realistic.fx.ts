// A striped tent sends a spiral of paper stars around its pennant. Lanterns flicker over the open curtains and warm confetti escapes the door.
import { nib } from '../../../spec/src/channel';
import { cycling } from '../../../spec/src/momentum';
import { vortexTrail } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { puffs } from '../../../spec/src/habitat';
import { plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('striped_tent', period, 3.294),
  ...ring(12, (a, i) =>
    nib('light_' + i, radial(a, 1.211, 0.209), 0.581, 0.993, swell('#ff981f', '#ffe659'), {
      phase: 'loop',
      time: i / 3,
      texture: 'soft_circle',
    }),
  ),
  ...puffs(
    'scatter',
    [0, -0.681, 1.011],
    0.153,
    period,
    1.072,
    [0.036, 1.162, 0.131],
    [0.081, 0.149],
    swell('#ffd47d', '#ff3e32'),
    paint(sprite('sky_petal'), 3, 1.317),
    { sheet: cycling(13, 3), turn: [-124, 135], rate: 12, count: 2, speed: [0.13, 0.895], gravity: 1.211 },
  ),
  ...vortexTrail(
    'stars',
    'loop',
    0.17,
    0.812,
    0.064,
    1.467,
    0.858,
    2.164,
    1.061,
    fade('#ffeb9e', '#ff9a39'),
    { y: 0.993, width: 0.041, steps: 23 },
  ),
  ...shimmer(
    'crest',
    'loop',
    [0.158, 1.59, 0.016],
    0.114,
    22,
    1.199,
    0.314,
    swell('#ffe4ae', '#ff8d28'),
    2.148,
    0.199,
    'sky_sparkle',
  ),
];
export default defineEffect({
  id: 'environment_loop/festival_tent',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
