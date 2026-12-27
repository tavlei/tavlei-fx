// A tailor shop with an arched shopfront and a giant spool on the roof. A metal sign in the shape of scissors twists beside the spool of thread.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_tailor', period, 2.984),
  ...clockwork(
    'joint',
    'guild_scissors',
    period,
    64,
    (u, a) => ({ p: [0.722, 1.872 - 0.953, -0.071], spin: [0, 53 * Math.sin(a), 12 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('shop', [-0.422, -0.114, 0.591], period, 0.943, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...puffs(
    'lights',
    [0.721, 0.336, 0.042],
    0.198,
    period,
    1.067,
    [0.046, 0.379, 0.012],
    [0.061, 0.176],
    swell('#ebfaff', '#62cbff'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 2, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/tailor',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
