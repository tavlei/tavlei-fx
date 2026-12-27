// A striped lighthouse sweeps a beam across the sea. A flash flares through the glass each time the reflector faces the viewer.
import { thread, nib } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { echoAt } from '../../../spec/src/wayfinding';
import { foot } from '../../../spec/src/habitat';
import { plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('beacon_spire', period, 2.941, 1, -23),
  ...foot('glassy', period, 3.23, -0.93, '#2f6fbc', 'soft_circle', -3),
  ...ring(45, (a, i) =>
    thread(
      'beacon_' + i,
      radial(a, 0.191, 0.952),
      radial(a, 1.71, 0.758),
      0.363,
      0.149,
      fade('#fffabd', '#ffb540', 0.537),
      { phase: 'loop', time: i / 15, stretch: 0.118, count: 8, spread: 0.047, intensity: 1.439, order: 2 },
    ),
  ),
  ...lamplight('lamp', [0, 0.962, 0.171], period, 1.362, pulseTone('#ff7d2c', '#ffd533', 0.364, 0.604)),
  ...nib('flare', [0, 0.956, 0.419], 1.581, 0.632, swell('#fffbea', '#ffcf73'), {
    phase: 'loop',
    time: 0.493,
    order: 4,
    intensity: 2.059,
  }),
  ...ring(6, (a, i) => [
    ...echoAt(
      'breaker_' + i,
      radial(a, 0.714, -0.899),
      1.541,
      1.429,
      fade('#baecff', '#3a93df', 0.858),
      'loop',
      i * 0.5,
    ),
    ...shimmer(
      'spume_' + i,
      'loop',
      radial(a, 0.648, -0.855),
      0.286,
      12,
      0.739,
      0.175,
      fade('#d5faff', '#51c9fc'),
      i * 0.5,
      0.344,
    ),
  ]),
];
export default defineEffect({
  id: 'environment_loop/lighthouse',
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
