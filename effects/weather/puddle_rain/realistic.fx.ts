// Raindrops land in shallow water with expanding ripples at different depths.
import { cycle16 } from '../../../spec/src/rupture';
import { foot } from '../../../spec/src/habitat';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...horizon('sky', 'cloud', [0, 0.923, -0.198], 3.158, period, 1, '#4f6c93', 0.842, -4, 0, 1.243),
  ...windborne(
    'shower',
    'crystal',
    period,
    32,
    [0.03, 1.063, 0.09],
    [-0.186, -2.162, 0.018],
    0.855,
    [0.048, 0.114],
    '#79cbff',
    '#288dda',
    { spread: 2.471, cycles: 3 },
  ),
  ...windborne(
    'splats',
    'ring',
    period,
    26,
    [-1.119, -0.827, 0.115],
    [0.009, -0.021, 0.002],
    0.755,
    [0.459, 0.953],
    '#5c91e3',
    '#c9fdff',
    { ground: true, spread: 1.028, mist: 0 },
  ),
  ...foot('pond', period, 3.157, -0.916, '#2d6584', 'soft_circle', -3, 0.79),
  ...ring(12, (a, i) =>
    at(
      radial(a, 0.436 + (i % 4) * 0.193, -0.763),
      part({
        id: 'wake_' + i,
        phase: 'loop',
        lifetime: 0.926,
        size: [0.621, 1.129],
        textureSheet: cycle16(),
        color: fade('#bbecff', '#288be5'),
        render: flat(sprite('season_ring'), 1, 1.378),
      }),
      (period * i) / 12 + 0.008,
    ),
  ),
];
export default defineEffect({
  id: 'weather/puddle_rain',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
