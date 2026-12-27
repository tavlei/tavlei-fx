// A handful of dandelion seeds detach from a pale head, wobble in the air and drift away among much smaller flecks of pollen.
import { mantle } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { fixture, curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.69;
const emitters: Emitter[] = [
  ...fixture('fuzz_head', period, 1.081, [-0.419, -0.944, 0], -6, 1.037),
  ...foot('stem', period, 1.674, -0.939, '#3c4021'),
  ...curtain(
    'bank',
    [-0.37, 0.118, -0.206],
    1.941,
    period,
    pulseTone('#354522', '#776730', 0.531, 0.689),
    'scribe_halo',
    { order: -2 },
  ),
  ...puffs(
    'parachutes',
    [-0.386, 0.134, 0.013],
    0.318,
    period,
    1.984,
    [0.639, 0.291, 0.051],
    [0.168, 0.347],
    swell('#fff7cc', '#e3cf9d'),
    paint(sprite('sky_down'), 3, 1.385),
    { rate: 19, speed: [0.017, 0.251], noise: 0.211, turn: [-61, 71] },
  ),
  ...puffs(
    'flecks',
    [-0.481, 0.224, 0],
    0.613,
    period,
    1.637,
    [0.491, 0.172, 0.022],
    [0.037, 0.113],
    swell('#ffff9d', '#cdbc42'),
    glow(1.458, 3),
    { rate: 22, count: 5, noise: 0.156, speed: [0.071, 0.158] },
  ),
  ...mantle(
    'deep',
    9,
    1.703,
    0.229,
    0.531,
    [0.157, 0.252, 0],
    swell('#979049', '#a4b436', 0.836),
    paint('soft_circle', -1),
  ),
];
export default defineEffect({
  id: 'environment_loop/pollen',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.69,
  phases: phases(['loop', 3.69]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
