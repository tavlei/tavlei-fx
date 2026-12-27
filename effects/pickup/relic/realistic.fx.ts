// Gilded arms protect a suspended crystal. Slow shafts of light fan out behind it until the cage flashes.
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { floatItem, pickupLight, rays, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, gradient, fade, swell, glow, phases, part, radial, ring, colors } from '../../../spec/src/layers';
const ringlight = gradient([0, '#ddb580', 0.68], [0.52, '#ffeab5', 1], [1, '#ddb580', 0.68]);
const spark = fade('#f9fbff', '#8195ff'),
  gold = swell('#ffed97', '#de914b');
const emitters: Emitter[] = [
  ...floatItem('sun_cage', 1.358, 2.4, { steps: 24, turns: 1, tilt: [6, -8, 1], bob: 0.092 }),
  ...pickupLight(2.4, 1.997, ringlight, true),
  ...haze('amber', [0, 0, -0.34], 2.621, 2.51, { gain: 0.849, phase: 'loop', tint: '#343454' }),
  ...rays(
    'halo',
    'loop',
    [0, 0.063, -0.23],
    11,
    1.384,
    0.134,
    2.25,
    swell('#f9bb4b', '#7162fd', 0.619),
    0.017,
    0.044,
  ),
  ...ring(14, (a, i) =>
    thread(
      'orbit_' + i,
      radial(a, 0.86, 0.536 * Math.sin(a)),
      radial(a + 0.977, 0.86, 0.536 * Math.sin(a + 0.977)),
      0.054,
      0.649,
      spark,
      { phase: 'loop', time: 0.148 * i, stretch: 0.027 },
    ),
  ),
  ...nib('cut', [0, 0.126, 0.214], 1.104, 2.349, swell('#b6e8ff', '#4ac5ff'), { phase: 'loop' }),
  ...nib('flare', [0, 0.106, 0], 2.733, 0.429, spark, { phase: 'proc', texture: sprite('pit_star') }),
  ...foil('filigree', 'proc', [0, 0.179, 0], 0.966, 0.246, 0.944, 31, gold),
  part({
    id: 'afterimage',
    phase: 'proc',
    anchor: 'source',
    size: 2.28,
    lifetime: 0.852,
    sizeOverLifetime: [
      [0, 0.31],
      [0.28, 0.74],
      [1, 1.2],
    ],
    color: spark,
    render: glow(1.26, 3, sprite('scribe_circle')),
  }),
];
export default defineEffect({
  id: 'pickup/relic',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: inks(emitters, {
      halo: swell('#db963d', '#be5331', 0.64),
      orbit: fade('#fff8b4', '#edbb4f'),
      cut: swell('#fff2b8', '#f79d3c'),
      flare: fade('#fbf7e0', '#ffbd61'),
      afterimage: fade('#ffea85', '#cc7742'),
    }),
  }),
  emitters,
});
