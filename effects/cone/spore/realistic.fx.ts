// A spongy green cloud of pollen rolls from the caster. Loose florets tumble over the cloud and slowly settle into the air.
import { inks } from '../../../spec/src/channel';
import { jet } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, glow, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  jet(
    'fog',
    19,
    [0.927, 0.114, 0],
    1.222,
    [0.681, 1.213],
    19,
    swell('#6ca75a', '#b9a936', 0.845),
    paint(sprite('smoke_billow'), -2, 1.216),
    {
      sheet,
      curl: 0.126,
      scale: [
        [0, 0.241],
        [0.598, 0.86],
        [1, 1.137],
      ],
    },
  ),
  jet(
    'brown',
    11,
    [0.86, -0.076, 0],
    1.228,
    [0.462, 0.846],
    17,
    swell('#52553e', '#664632', 0.934),
    paint(sprite('smoke_wisp'), -3),
    { sheet, curl: 0.12 },
  ),
  jet('pollen', 58, [1.139, 0.128, 0], 1.086, [0.043, 0.122], 21, swell('#f3ff86', '#ffffb8'), glow(1.577, 3), {
    curl: 0.163,
  }),
  jet(
    'cup',
    13,
    [0.947, 0.162, 0],
    1.182,
    [0.124, 0.256],
    22,
    swell('#fbca4d', '#b5e380'),
    paint(sprite('spring_bud'), 2, 1.158),
    { curl: 0.12, turn: [-173, 169] },
  ),
  jet(
    'seed',
    11,
    [1.11, 0.161, 0],
    1.114,
    [0.103, 0.191],
    16,
    fade('#aec73a', '#537422'),
    paint(sprite('leaf_tumble_b'), 1, 1.214),
    { sheet, gravity: 0.687, curl: 0.234 },
  ),
];
export default defineEffect({
  id: 'cone/spore',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 86,
  duration: 3.153,
  phases: phases(['loop', 3.153]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: inks(emitters, {
      fog: swell('#acc42c', '#819013', 0.859),
      brown: swell('#614451', '#463259', 0.855),
      pollen: swell('#eeff70', '#99d01e'),
      cup: swell('#c86ebc', '#9f33ba'),
      seed: fade('#96bf5b', '#684081'),
    }),
  }),
  emitters,
});
