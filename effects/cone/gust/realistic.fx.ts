// Three wind ribbons pull loose leaves and dust into a gust. The upper band curls back while the lower one sheds heavier particles.
import { thread } from '../../../spec/src/channel';
import { jet } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, streak, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 3 }, (_, j) =>
    Array.from({ length: 9 }, (_, i) => {
      const x = i / 5.84,
        h = (j - 1) * x * 0.362 + 0.071 * Math.sin(4.1 * x + j * 2.618);
      return thread(
        'wind_' + j + '_' + i,
        [x, h, 0.146 * Math.sin(i * 0.691 + j)],
        [x + 0.276, h + 0.04 * Math.cos(4 * x), 0.15 * Math.cos(i * 0.613)],
        0.082,
        0.198,
        swell('#c6ecf1', '#659cb9', 0.806),
        { phase: 'loop', aim: true, time: 0.172 * i + 0.438 * j, stretch: 0.176, rise: 0.037 },
      );
    }).flat(),
  ).flat(),
  jet(
    'gust',
    22,
    [1.534, 0.068, 0],
    0.872,
    [0.638, 1.024],
    14,
    swell('#8ebed2', '#cce2e8', 0.642),
    paint(sprite('smoke_wisp'), 0, 1.361),
    {
      sheet,
      turn: [-118, -66],
      curl: 0.154,
      scale: [
        [0, 0.191],
        [1, 1.167],
      ],
    },
  ),
  jet(
    'trail',
    19,
    [1.291, -0.053, 0],
    0.972,
    [0.421, 0.693],
    12,
    swell('#425957', '#394855', 0.821),
    paint(sprite('scribe_halo'), -3),
    {
      curl: 0.091,
      scale: [
        [0, 0.191],
        [0.647, 0.846],
        [1, 1.267],
      ],
    },
  ),
  jet(
    'soil',
    17,
    [1.246, -0.154, 0],
    0.936,
    [0.591, 0.914],
    16,
    swell('#697681', '#8b846c', 0.866),
    paint(sprite('smoke_billow'), -2),
    { sheet, turn: [-107, -76] },
  ),
  jet(
    'leaves',
    12,
    [1.468, 0.16, 0],
    0.888,
    [0.14, 0.301],
    19,
    fade('#bf9441', '#7fab4b'),
    paint(sprite('leaf_tumble_a'), 2),
    { sheet, curl: 0.276, gravity: 0.215 },
  ),
  jet(
    'lines',
    47,
    [2.151, 0.029, 0],
    0.584,
    [0.043, 0.081],
    17,
    fade('#defcff', '#9dd8f4'),
    streak(0.103, 3, 1.721, sprite('pace_slip')),
    { curl: 0.099 },
  ),
];
export default defineEffect({
  id: 'cone/gust',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 86,
  duration: 2.398,
  phases: phases(['loop', 2.398]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
