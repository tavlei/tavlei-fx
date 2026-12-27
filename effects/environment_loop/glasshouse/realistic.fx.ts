// A sprout vane follows the wind above five panes of warm glass. Fresh pollen drifts across the roof.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('greenhouse', period, 2.73, 1, -12),
  ...clockwork('spire', 'sprout_vane', period, 60, (t, a) => ({
    p: [0, 0.907, 0],
    spin: [0, -21 + 47 * Math.sin(a) + 22 * Math.sin(3 * a), 0],
  })),
  ...puffs(
    'pollen',
    [-1.075, 0.029, 0.629],
    0.424,
    period,
    1.824,
    [1.141, 0.386, 0.062],
    [0.063, 0.127],
    swell('#faffc9', '#9de733'),
    glow(1.452, 4, sprite('sky_sparkle')),
    { rate: 34, noise: 0.413 },
  ),
  ...lamplight('seed', [0, -0.141, 0.739], period, 1.127, pulseTone('#feb735', '#fff56b', 0.242, 0.442)),
];
export default defineEffect({
  id: 'environment_loop/glasshouse',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
