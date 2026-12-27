// A long hand runs up the face of a tiled clocktower. The dial glints on each quarter and a cyan pulse spreads on the hour.
import { nib } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { echoAt } from '../../../spec/src/wayfinding';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('hour_tower', period, 2.316),
  ...clockwork('minute', 'clock_hand', period, 60, (u) => ({ p: [0, 0.524, 0.589], spin: [0, 0, -360 * u] })),
  ...ring(4, (a, i) =>
    nib(
      'chime_' + i,
      [0.368 * Math.sin(a), 0.524 + 0.368 * Math.cos(a), 0.629],
      0.516,
      0.491,
      fade('#d2ffff', '#5ba4ff'),
      { phase: 'loop', time: i, order: 4 },
    ),
  ),
  ...ring(3, (_, i) =>
    echoAt('beat_' + i, [0, -0.913, 0], 2.363, 0.968, fade('#c5f6ff', '#4776c9'), 'loop', 0.234 * i),
  ),
  ...shimmer(
    'hour',
    'loop',
    [0, 1.637, 0],
    0.104,
    36,
    1.135,
    0.237,
    swell('#d5ffff', '#657cf3'),
    0.006,
    0.218,
    'sky_sparkle',
  ),
  ...lamplight('glow', [0, -0.34, 0.438], period, 1.079, pulseTone('#139dcc', '#479dff', 0.327, 0.562)),
];
export default defineEffect({
  id: 'environment_loop/clocktower',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
