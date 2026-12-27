// Ascending amber chevrons trace the rising force. Each crosses a band of soft light and leaves a thin wake of sparks.
import { mantle } from '../../../spec/src/remedies';
import { eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  gradient,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const period = 2.154;
const emitters: Emitter[] = [
  skin('under', period, 2.146, pulseTone('#613124', '#8a4629', 0.621, 0.79)),
  ...Array.from({ length: 4 }, (_, i) =>
    at(
      [0, -0.642, 0.09],
      part({
        id: 'order_' + i,
        phase: 'loop',
        velocity: [0, 1.017, 0],
        lifetime: 1.441,
        size: 1.27,
        space: 'world',
        color: gradient(
          [0, '#ac4425', 0],
          [0.192, '#ed7a21', 0.928],
          [0.683, '#ffdb74', 0.953],
          [1, '#ffeeb6', 0],
        ),
        sizeOverLifetime: [
          [0, 0.463],
          [0.311, 0.889],
          [0.752, 1.139],
          [1, 1.208],
        ],
        render: paint(sprite('condition_chevron'), 1, 1.48),
      }),
      (i * period) / 4,
    ),
  ).flat(),
  ...mantle(
    'embers',
    32,
    0.94,
    0.068,
    0.695,
    [0, 0.629, 0],
    swell('#ffdc8d', '#ff9424'),
    { ...streak(0.119, 3), blend: 'additive' },
    { scatter: 0.153 },
  ),
  ...mantle(
    'rise',
    6,
    1.193,
    1.148,
    0.269,
    [0, 0.43, 0],
    swell('#ffc578', '#d18643', 0.573),
    paint(sprite('smoke_column_b'), 0),
    { sheet, curl: 0.136, turn: 10 },
  ),
  eject('uplift', 0.564, 37, 0.695, 0.094, 1.17, [0, 0.782, 0], 0.526, fade('#fff5b7', '#ff961b'), {
    ...streak(0.146, 4),
    blend: 'additive',
  }),
  ...at(
    [0, -0.537, 0.185],
    part({
      id: 'ascend',
      phase: 'proc',
      anchor: 'source',
      lifetime: 0.733,
      size: 1.716,
      velocity: [0, 1.842, 0],
      color: fade('#fffbdf', '#ef922a'),
      render: glow(1.713, 5, sprite('condition_chevron')),
    }),
  ),
];
export default defineEffect({
  id: 'status/empower',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.154,
  phases: phases(['loop', 2.154], ['proc', 0.884]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
