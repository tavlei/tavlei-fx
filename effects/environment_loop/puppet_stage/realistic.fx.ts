// A travelling theatre stage with striped canopy, lintel lights and a curtained booth. A marionette jumps up to bow as the footlights blink.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  ...plot('guild_theatre', period, 2.984),
  ...clockwork(
    'joint',
    'guild_puppet',
    period,
    48,
    (u, a) => ({
      p: [0.308 * Math.sin(a), 0.984 + 0.151 * Math.sin(2 * a) - 0.953, 0.146],
      spin: [9 + 14 * Math.sin(a), 24 * Math.sin(a), 17 * Math.cos(2 * a)],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('left', [-0.833, -0.605, 0.886], period, 0.598, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...lamplight('right', [0.833, -0.605, 0.886], period, 0.598, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...puffs(
    'lights',
    [0, -0.563, 0.511],
    0.392,
    period,
    1.067,
    [0.046, 0.645, 0.012],
    [0.061, 0.176],
    swell('#ffe292', '#e7537c'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 2, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/puppet_stage',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
