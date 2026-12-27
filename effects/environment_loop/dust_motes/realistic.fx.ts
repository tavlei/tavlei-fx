// Backlit particles drift in and out of a narrow shaft of window light, from tiny grains to soft, out-of-focus circles.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 4.181;
const emitters: Emitter[] = [
  ...curtain(
    'mass',
    [0.046, -0.081, -0.409],
    2.891,
    period,
    pulseTone('#55402c', '#5b4739', 0.412, 0.621),
    'scribe_halo',
    { order: -4 },
  ),
  ...curtain(
    'dark',
    [-0.136, -0.033, -0.273],
    3.517,
    period,
    pulseTone('#473833', '#705640', 0.61, 0.812),
    'sky_beam',
    { turn: 17, order: -3 },
  ),
  ...curtain(
    'light',
    [0.06, 0.027, -0.143],
    3.239,
    period,
    pulseTone('#d5ad7a', '#ffe4aa', 0.267, 0.474),
    'sky_beam',
    { turn: 18, order: -2 },
  ),
  ...airborne(
    'grain',
    67,
    1.687,
    1.113,
    [0.073, 0.119, 0],
    [0.024, 0.071],
    swell('#fff8bc', '#f8ca67'),
    glow(1.466, 3),
    { noise: 0.136 },
  ),
  ...airborne(
    'glint',
    11,
    1.419,
    0.976,
    [0.12, 0.071, 0.031],
    [0.071, 0.181],
    swell('#fffbe8', '#e4c48a'),
    glow(1.343, 4, sprite('sky_sparkle')),
    { noise: 0.111 },
  ),
  ...airborne(
    'shadow',
    18,
    1.273,
    1.04,
    [0.107, 0.159, 0],
    [0.123, 0.301],
    swell('#986d42', '#645038', 0.696),
    paint('soft_circle', 1),
    { noise: 0.097 },
  ),
];
export default defineEffect({
  id: 'environment_loop/dust_motes',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 4.181,
  phases: phases(['loop', 4.181]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
