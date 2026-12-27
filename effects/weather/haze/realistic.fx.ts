// Layered banks of cool fog move at different speeds, picked out by scattered shafts of light and drifting dust.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 5.369;
const emitters: Emitter[] = [
  ...curtain(
    'distance',
    [0, -0.123, -0.213],
    3.845,
    period,
    pulseTone('#47495c', '#626175', 0.781, 0.889),
    'scribe_halo',
    { order: -4 },
  ),
  ...curtain(
    'beams',
    [0, 0.162, -0.125],
    3.261,
    period,
    pulseTone('#9895a7', '#bdb3ba', 0.447, 0.619),
    'sky_beam',
    { turn: 7, order: -2 },
  ),
  ...airborne(
    'wisps',
    12,
    2.257,
    0.697,
    [0.106, -0.037, 0.018],
    [1.019, 1.839],
    swell('#9b9ead', '#80869a', 0.684),
    paint(sprite('smoke_billow'), 0),
    { sheet, noise: 0.129, turn: [-141, 165] },
  ),
  ...puffs(
    'front',
    [-0.471, -0.529, 0],
    0.411,
    period,
    2.638,
    [0.234, 0.041, 0.019],
    [1.146, 1.768],
    swell('#6a6c89', '#a3a9b8', 0.744),
    paint(sprite('smoke_wisp'), 1),
    { rate: 18, turn: [-124, -74], noise: 0.129, sheet },
  ),
  ...airborne(
    'dust',
    38,
    1.267,
    1.073,
    [0.151, 0.053, 0],
    [0.031, 0.089],
    swell('#f2eae2', '#bec9d9', 0.784),
    glow(1.192, 3),
    { noise: 0.154 },
  ),
];
export default defineEffect({
  id: 'weather/haze',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 5.369,
  phases: phases(['loop', 5.369]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
