// The chimney sends up two kinds of smoke. Dense clouds slowly bend with the breeze while stray wisps peel away near the rim.
import { fixture, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.818;
const emitters: Emitter[] = [
  ...fixture('chimney', period, 0.965, [-0.284, -0.963, 0], -21, 1.178),
  ...foot('ash', period, 1.711, -0.962, '#2b2227'),
  ...puffs(
    'cloud',
    [-0.288, 0.211, 0.032],
    0.097,
    period,
    1.993,
    [0.327, 0.617, 0],
    [0.752, 1.138],
    swell('#827888', '#544757', 0.858),
    paint(sprite('smoke_billow'), 0, 1.141),
    {
      rate: 24,
      noise: 0.107,
      sheet,
      scale: [
        [0, 0.311],
        [0.46, 0.841],
        [1, 1.351],
      ],
    },
  ),
  ...puffs(
    'tail',
    [-0.291, 0.258, 0.01],
    0.091,
    period,
    1.723,
    [0.422, 0.663, 0],
    [0.711, 1.285],
    swell('#cbc9c4', '#aaa0ae', 0.748),
    paint(sprite('smoke_wisp'), 2, 1.197),
    { rate: 14, sheet, noise: 0.171, turn: [-46, -16] },
  ),
  ...puffs(
    'soot',
    [-0.296, 0.249, 0],
    0.07,
    period,
    1.041,
    [0.284, 0.57, 0.026],
    [0.021, 0.056],
    swell('#efbc6a', '#753725'),
    paint('disc', 3),
    { rate: 18, count: 2, speed: [0.121, 0.264], gravity: 0.529 },
  ),
];
export default defineEffect({
  id: 'environment_loop/chimney_smoke',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.818,
  phases: phases(['loop', 3.818]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
