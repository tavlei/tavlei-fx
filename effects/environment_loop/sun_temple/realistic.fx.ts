// A stepped sun temple with twin obelisks and a rotating reliquary. Sun rays turn around an empty centre as motes rise above the stone steps.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_fane', period, 2.984),
  ...clockwork(
    'joint',
    'guild_sun',
    period,
    64,
    (u, a) => ({ p: [0, 1.984 + 0.126 * Math.sin(2 * a) - 0.953, -0.186], spin: [0, 16 * Math.sin(a), 360 * u] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0, 0.282, -0.177],
    0.361,
    period,
    1.067,
    [0.046, 0.773, 0.012],
    [0.061, 0.176],
    swell('#fff7c2', '#ffc548'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 5, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
  ...lamplight('halo', [0, 1.018, -0.327], period, 1.45, pulseTone('#ff9424', '#ffeb81', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/sun_temple',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
