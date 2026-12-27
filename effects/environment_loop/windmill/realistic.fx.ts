// A white corn mill catches the evening wind. Its sails turn past the timber rail as a stream of chaff drifts through the blades.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('windmill', period, 2.189),
  ...clockwork('sails', 'linen_sails', period, 45, (u) => ({ p: [0, 0.485, 0.658], spin: [0, 0, 11 - 180 * u] })),
  ...puffs(
    'husk',
    [-1.121, -0.132, 0.219],
    0.357,
    period,
    1.592,
    [1.255, 0.322, 0.099],
    [0.066, 0.152],
    swell('#fef0a8', '#c18637'),
    paint(sprite('leaf_torn'), 3, 1.4),
    { rate: 17, turn: [-88, 114], noise: 0.19 },
  ),
  ...puffs(
    'dust',
    [0.126, -0.676, 0.69],
    0.309,
    period,
    1.116,
    [0.464, 0.238, 0],
    [0.04, 0.16],
    swell('#ffe699', '#f3993c', 0.77),
    glow(1.269, 3),
    { count: 3, rate: 16, noise: 0.13 },
  ),
  ...lamplight('window', [0.276, 0.106, 0.316], period, 0.541, pulseTone('#ff8429', '#fff3a4', 0.376, 0.553)),
];
export default defineEffect({
  id: 'environment_loop/windmill',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
