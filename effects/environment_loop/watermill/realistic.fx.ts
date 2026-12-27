// A flume empties onto an overshot paddle wheel. Water breaks over each bucket and falls into the millrace beside the smoking roof.
import { echoAt } from '../../../spec/src/wayfinding';
import { foot, puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, glow, streak, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('river_house', period, 2.774),
  ...clockwork(
    'wheel',
    'paddle_drum',
    period,
    45,
    (u) => ({ p: [0.573, -0.258, 0.312], spin: [0, 0, -180 * u] }),
    { gain: 1.285 },
  ),
  ...foot('millrace', period, 2.889, -0.941, '#2769ad', 'soft_circle', -3, 0.893),
  ...flue('smoke', [-0.861, 1.052, -0.188], period, 0.806, -0.172),
  ...puffs(
    'flume',
    [1.176, 0.448, 0.222],
    0.052,
    period,
    0.598,
    [-0.482, -0.378, 0.094],
    [0.061, 0.113],
    fade('#e9ffff', '#47b7f9'),
    streak(0.08, 3, 1.63),
    { rate: 36, count: 6, speed: [0.014, 0.117], gravity: 4.622 },
  ),
  ...puffs(
    'foam',
    [0.932, -0.859, 0.401],
    0.153,
    period,
    0.533,
    [0.297, 0.639, 0.064],
    [0.059, 0.163],
    swell('#edffff', '#65c6ff'),
    glow(1.639, 3),
    { rate: 22, count: 4, speed: [0.113, 0.739], gravity: 3.49 },
  ),
  ...ring(5, (_, i) =>
    echoAt('ring_' + i, [0.838, -0.902, 0.309], 1.444, 1.111, fade('#b5f7ff', '#69baf1'), 'loop', 0.6 * i),
  ),
];
export default defineEffect({
  id: 'environment_loop/watermill',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
