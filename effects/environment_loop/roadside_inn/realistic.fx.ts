// A warm roadside inn with an open chimney, balcony and lantern by the door. A frothy tankard sign sways by the balcony.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, flue, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...plot('guild_inn', period, 2.984),
  ...clockwork(
    'joint',
    'guild_tankard',
    period,
    56,
    (u, a) => ({ p: [1.039, 1.828 - 0.953, 0.524], spin: [0, 15 * Math.sin(a), 18 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...flue('smoke', [0.476, 1.433, -0.246], period, 0.542, -0.193, false),
  ...lamplight('glow', [-0.343, -0.15, 0.676], period, 0.798, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/roadside_inn',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
