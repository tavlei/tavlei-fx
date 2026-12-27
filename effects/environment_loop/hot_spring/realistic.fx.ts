// A tiled bath and terrace under two pagoda roofs with a pivoting bamboo chute. A bamboo chute tips into a steaming bath.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_bathhouse', period, 2.984),
  ...clockwork(
    'joint',
    'guild_chute',
    period,
    64,
    (u, a) => ({ p: [0.803, 0.96 - 0.953, 0.389], spin: [0, 0, -12 + 38 * Math.sin(a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'bath',
    [-0.169, -0.41, 0.476],
    0.414,
    period,
    1.273,
    [0.086, 0.704, 0.027],
    [0.27, 0.681],
    swell('#e2fffc', '#84c3c8', 0.721),
    paint(sprite('smoke_wisp'), 2, 1.221),
    { rate: 19, sheet, noise: 0.147 },
  ),
  ...puffs(
    'spill',
    [0.353, -0.147, 0.389],
    0.022,
    period,
    0.431,
    [-0.301, -0.151, 0],
    [0.032, 0.079],
    fade('#ffffff', '#43d7ff'),
    paint('disc', 3, 1.21),
    { rate: 14, count: 3, gravity: 4.938 },
  ),
];
export default defineEffect({
  id: 'environment_loop/hot_spring',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
