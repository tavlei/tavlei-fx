// A toothed disk traverses an iron track, scraping sparks from the runners and reversing its spin at the two end stops.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, weld } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, streak, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#ff822b'),

  ...plot('mill_track', period, 2.831, 0.964, 0, -0.942),
  ...clockwork(
    'saw',
    'grinder',
    period,
    60,
    (_, a) => ({ p: [1.008 * Math.sin(a), -0.299, 0], spin: [0, 0, -256 * Math.sin(a)], size: 0.929 }),
    { smooth: true },
  ),
  ...ring(19, (a, i) => weld('grind_' + i, [1.008 * Math.sin(a), -0.81, 0.176], (period * i) / 19, 7)),
  ...puffs(
    'iron',
    [0, -0.611, 0.167],
    0.214,
    period,
    0.589,
    [0.811, 0.468, 0.246],
    [0.023, 0.066],
    fade('#ffd15c', '#fe460c'),
    streak(0.074, 3, 1.467),
    { rate: 13, count: 3, gravity: 2.491, speed: [0.441, 0.984] },
  ),
];
export default defineEffect({
  id: 'zone/rail_saw',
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
