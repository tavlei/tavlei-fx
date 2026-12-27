// A metal drum rolls back and forth over the floor. Offset studs strike the stone in rows and kick hot grains out to either side.
import { clockwork } from '../../../spec/src/machinery';
import { beats, grit, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...hazard(period, '#d76335'),

  ...clockwork(
    'drum',
    'spiked_drum',
    period,
    80,
    (_, a) => ({ p: [0, -0.217, 0.701 * Math.sin(a)], spin: [133 * Math.sin(a), -17, 0], size: 1.113 }),
    { smooth: true },
  ),
  ...ring(12, (a, i) =>
    grit(
      'dust_' + i,
      [(i % 2 ? 1 : -1) * 0.876, -0.824, 0.748 * Math.sin(a)],
      (period * i) / 12,
      0.514,
      '#b87744',
    ),
  ),
  ...ring(2, (_, i) =>
    beats(
      'stop_' + i,
      [0, -0.884, i ? -1.38 : 1.38],
      period,
      2,
      swell('#fc6a11', '#ffcf62'),
      0.767,
      0.838 + i * 0.098,
    ),
  ),
];
export default defineEffect({
  id: 'zone/spine_roller',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
