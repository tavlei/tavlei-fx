// A steep roofed town hall with a high vane spindle and double doors. A gilded rooster swivels to the wind, overshoots and settles on its spindle.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, streak, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_wind_dial', period, 2.984),
  ...clockwork(
    'joint',
    'guild_rooster',
    period,
    72,
    (u, a) => ({ p: [0, 2.141 - 0.953, 0], spin: [0, 66 * Math.sin(a) + 13 * Math.sin(4 * a), 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('dial', [0, 0.608, 0.693], period, 0.582, pulseTone('#ffb958', '#ffef95', 0.374, 0.84)),
  ...puffs(
    'wind',
    [-1.183, 0.91, -0.165],
    0.21,
    period,
    1.354,
    [1.746, 0.153, 0.043],
    [0.128, 0.311],
    swell('#baf9ff', '#8cb8cc', 0.822),
    streak(0.14, 2, 1.291, sprite('pace_slip')),
    { rate: 13 },
  ),
];
export default defineEffect({
  id: 'environment_loop/weather_vane',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
