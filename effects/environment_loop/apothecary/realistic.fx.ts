// An apothecary with a vaulted extension, coloured bottles and a hanging bracket. A flask swings over the samples, giving off little motes of green light.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_herb_house', period, 2.984),
  ...clockwork(
    'joint',
    'guild_mortar_sign',
    period,
    64,
    (u, a) => ({ p: [0.774, 1.768 - 0.953, 0.142], spin: [0, 17 * Math.cos(a), 18 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0.528, -0.081, 0.273],
    0.241,
    period,
    1.067,
    [0.046, 0.534, 0.012],
    [0.061, 0.176],
    swell('#b3ff74', '#5ddb97'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 3, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
  ...flue('smoke', [-0.842, 1.22, -0.511], period, 0.688, 0.248, false),
];
export default defineEffect({
  id: 'environment_loop/apothecary',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
