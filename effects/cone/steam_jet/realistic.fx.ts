// A narrow column of compressed steam turns into a rolling bank of mist. Condensation leaves the hot core, then falls.
import { jet } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, streak, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  jet(
    'pipe',
    21,
    [1.442, 0, 0],
    0.808,
    [0.311, 0.761],
    13,
    swell('#436588', '#758b9f', 0.714),
    paint(sprite('scribe_halo'), -3),
    {
      scale: [
        [0, 0.149],
        [0.648, 0.804],
        [1, 1.317],
      ],
      curl: 0.137,
    },
  ),
  jet(
    'vapour',
    34,
    [1.871, 0.083, 0],
    0.698,
    [0.597, 1.142],
    14,
    swell('#f6ffff', '#c8d5db', 0.956),
    paint(sprite('smoke_billow'), 0, 1.278),
    {
      sheet,
      turn: [-108, -78],
      curl: 0.081,
      scale: [
        [0, 0.147],
        [0.251, 0.49],
        [0.737, 1],
        [1, 1.169],
      ],
    },
  ),
  jet(
    'underside',
    18,
    [1.535, -0.15, 0],
    0.805,
    [0.611, 1.125],
    13,
    swell('#406488', '#3f536b', 0.899),
    paint(sprite('smoke_column_b'), -3),
    {
      sheet,
      curl: 0.093,
      turn: [-112, -61],
      scale: [
        [0, 0.135],
        [1, 1.199],
      ],
    },
  ),
  jet(
    'wisp',
    18,
    [1.317, 0.209, 0],
    0.892,
    [0.421, 0.911],
    18,
    swell('#e5eef9', '#90c1d6', 0.819),
    paint(sprite('smoke_wisp'), 1),
    { sheet, curl: 0.217, turn: [-129, -53] },
  ),
  jet(
    'mist',
    19,
    [2.168, 0.119, 0],
    0.373,
    [0.093, 0.221],
    6,
    swell('#f4feff', '#bcecff'),
    streak(0.149, 3, 1.482),
    { aperture: 0.036 },
  ),
  jet('rain', 41, [1.603, 0.263, 0], 0.883, [0.033, 0.082], 16, fade('#c1f8ff', '#4e9bd1'), streak(0.047, 2), {
    gravity: 2.737,
    fall: true,
    curl: 0.037,
  }),
];
export default defineEffect({
  id: 'cone/steam_jet',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 86,
  duration: 2.716,
  phases: phases(['loop', 2.716]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
