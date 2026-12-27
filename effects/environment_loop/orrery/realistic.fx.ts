// Three tilted brass rings carry small enamel planets around a miniature sun. A halo pulses on the spindle and cold stars blink between the orbits.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('planet_machine', period, 2.272),
  ...clockwork('rings', 'brass_orbits', period, 80, (u) => ({ p: [0, 0.381, 0], spin: [21, 360 * u, 14] }), {
    gain: 1.418,
  }),
  ...lamplight('sun', [0, 0.381, 0.225], period, 1.619, pulseTone('#ed6819', '#ffce49', 0.519, 0.817), 3),
  ...puffs(
    'stars',
    [0, 0.418, 0],
    1.092,
    period,
    1.284,
    [0.052, 0.047, 0.061],
    [0.107, 0.239],
    swell('#ade8ff', '#8372cf'),
    glow(1.573, 3, sprite('sky_sparkle')),
    { rate: 19, count: 2, noise: 0.061 },
  ),
  ...curtain(
    'sky',
    [0, 0.423, -0.748],
    2.842,
    period,
    pulseTone('#242553', '#575e90', 0.58, 0.736),
    'scribe_halo',
    { order: -2 },
  ),
];
export default defineEffect({
  id: 'environment_loop/orrery',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
