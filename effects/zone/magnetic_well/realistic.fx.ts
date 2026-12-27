// Iron filings stream toward a horseshoe coil. A heavy stone floats above its poles and drops with an electrical kick when the field releases.
import { streamers } from '../../../spec/src/voltage';
import { thread } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight, weld } from '../../../spec/src/machinery';
import { piston, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...hazard(period, '#62efff'),

  ...plot('horseshoe', period, 2.294, 0.963, 0, -0.746, 1.221),
  ...clockwork(
    'ore',
    'lodestone',
    period,
    60,
    (_, a, i) => ({
      p: [
        0.176 * Math.sin(a),
        0.463 + 0.651 * piston(i / 60, 0.084, 0.38, 0.824, 0.921) + 0.088 * Math.sin(a * 3),
        0,
      ],
      spin: [i * 3, i * 6, 17],
    }),
    { smooth: true },
  ),
  ...ring(12, (a, i) => [
    ...thread(
      'particle_' + i,
      radial(a, 1.394, -0.889),
      [0.283 * Math.cos(a), 0.429, 0.086],
      0.068,
      0.841,
      swell('#96f6ff', '#25c3fb'),
      { phase: 'loop', time: i * 0.329, stretch: 0.11, count: 6, spread: 0.097, rise: 0.457 },
    ),
    ...streamers(
      'fork_' + i,
      'loop',
      [i % 2 ? -0.406 : 0.406, 0.219, 0.021],
      [0, 0.61 + 0.347 * Math.sin(a * 0.5), 0.121],
      0.31 * i,
      0.147,
      0.207,
      'source',
      i % 4,
    ),
  ]),
  ...weld('end', [0, 0.266, 0.183], 3.653, 28),
  ...lamplight('charge', [0, 0.376, -0.123], period, 1.663, pulseTone('#1549ed', '#68f2ff', 0.249, 0.563), -1),
];
export default defineEffect({
  id: 'zone/magnetic_well',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
