// An ore lift rises to its headgear with three blue crystals in the cage. The cable shortens until the ore reaches the chute.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const lift = (a: number) => 0.077 - 0.518 * Math.cos(a);
const emitters: Emitter[] = [
  ...plot('lift_frame', period, 2.467),
  ...clockwork('cage', 'pit_cage', period, 72, (t, a) => ({ p: [0, lift(a), 0] }), { smooth: true }),
  ...clockwork('cable', 'reeving', period, 72, (t, a) => ({ p: [0, 1.194, 0], size: 0.767 - lift(a) })),
  ...lamplight('hub', [0, 1.15, 0.524], period, 0.738, pulseTone('#ff7a25', '#fff795')),
  ...motePath(
    'ore',
    period,
    36,
    (a, u) => [0.293 * Math.sin(a * 3), lift(a) + 0.107, 0.256],
    fade('#caffff', '#4f8bff'),
    0.248,
    0.441,
    'sky_sparkle',
    0.237,
  ),
];
export default defineEffect({
  id: 'environment_loop/mine_lift',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
