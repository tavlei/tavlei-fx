// An open-front studio with shelves of clay pots, a foot wheel and a kiln. A freshly thrown pot spins past the hot kiln while smoke drifts out of the chimney.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, flue, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...plot('guild_pottery', period, 2.984),
  ...clockwork(
    'joint',
    'guild_pot',
    period,
    56,
    (u, a) => ({ p: [0.471, 0.653 - 0.953, 0.372], spin: [0, 720 * u, 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...flue('smoke', [-0.812, 1.19, -0.309], period, 0.79, 0.146, false),
  ...lamplight('flame', [-0.532, -0.39, 0.647], period, 0.934, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/pottery',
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
