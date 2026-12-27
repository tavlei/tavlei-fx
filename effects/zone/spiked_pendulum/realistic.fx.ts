// A spiked weight swings under a red gantry. A shower of hot flecks grazes the floor as the ball passes the midpoint.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight, weld } from '../../../spec/src/machinery';
import { grit, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#f85526'),

  ...plot('swing_arch', period, 2.894, 1, 0),
  ...clockwork('flail', 'flail', period, 60, (_, a) => ({
    p: [0, 1.321, 0.056],
    spin: [0, 16, 48 * Math.sin(a)],
    size: 1.094,
  })),
  ...ring(2, (_, i) => [
    ...weld('friction_' + i, [0, -0.777, 0.081], i * 1.5, 23),
    ...grit('rust_' + i, [0, -0.779, 0.153], i * 1.5 + 0.05, 0.634, '#c09761'),
  ]),
  ...lamplight('hook', [0, 1.299, 0.564], period, 0.641, pulseTone('#ec3a16', '#ffa311', 0.381, 0.718)),
];
export default defineEffect({
  id: 'zone/spiked_pendulum',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
