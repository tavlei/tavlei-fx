// A wooden dock crane lowers a lashed crate. The cable pays out at the speed of the sling and an amber lamp marks the hoist.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4;
const lift = (angle: number) => -0.055 - 0.309 * Math.cos(angle);
const emitters: Emitter[] = [
  ...plot('dock_jib', period, 2.828),
  ...clockwork('load', 'quay_load', period, 60, (t, a) => ({ p: [1.031, lift(a), 0] }), { smooth: true }),
  ...clockwork('rope', 'reeving', period, 60, (t, a) => ({ p: [1.031, 0.861, 0], size: 0.46 - lift(a) })),
  ...lamplight('hub', [1.02, 0.866, 0.391], period, 0.626, pulseTone('#ff9122', '#fff4a5', 0.247, 0.692)),
  ...puffs(
    'dust',
    [0.95, -0.589, 0.009],
    0.206,
    period,
    0.61,
    [0.207, 0.233, 0.032],
    [0.054, 0.14],
    swell('#fff6ae', '#e68a38'),
    glow(1.268, 2),
    { count: 2, speed: [0.02, 0.38], rate: 11 },
  ),
];
export default defineEffect({
  id: 'environment_loop/cargo_crane',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
