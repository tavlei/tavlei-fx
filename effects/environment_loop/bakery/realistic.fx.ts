// Steam curls over a striped awning. A knotted pastry sign swings from a beam above the fresh bread.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('bakery_corner', period, 2.778),
  ...clockwork('pretzel', 'pretzel_sign', period, 64, (u, a) => ({
    p: [0.584, 0.964, 0],
    spin: [0, 0, 21 * Math.sin(2 * a) + 4.8 * Math.sin(a)],
  })),
  ...flue('bake', [-0.743, 1.123, -0.401], period, 0.794, 0.179),
  ...puffs(
    'warmth',
    [-0.177, -0.232, 0.531],
    0.25,
    period,
    0.996,
    [0.067, 0.448, 0.08],
    [0.147, 0.376],
    swell('#fffddc', '#ffae77', 0.651),
    paint(sprite('smoke_wisp'), 3, 1.279),
    { sheet, rate: 13, noise: 0.116 },
  ),
  ...lamplight('oven', [-0.156, -0.469, 0.883], period, 0.944, pulseTone('#ff7119', '#ffe791', 0.341, 0.714)),
];
export default defineEffect({
  id: 'environment_loop/bakery',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
