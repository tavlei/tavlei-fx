// A high-wing mail plane bobs on an updraft. Its airscrew spins while two pale streaks peel away astern.
import { foot, puffs } from '../../../spec/src/habitat';
import { clockwork } from '../../../spec/src/machinery';
import { motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3;
const fly = (a: number): Vec3 => [
  0.239 + 0.222 * Math.cos(a),
  0.204 + 0.189 * Math.sin(2 * a),
  0.093 * Math.sin(a),
];
const emitters: Emitter[] = [
  ...foot('shadow', period, 2.174, -0.917, '#151731'),
  ...clockwork('wing', 'flyer', period, 60, (t, a) => ({ p: fly(a), spin: [0, -31, 0] }), { smooth: true }),
  ...clockwork(
    'prop',
    'nose_rotor',
    period,
    60,
    (t, a) => ({ p: [fly(a)[0] + 0.752, fly(a)[1], fly(a)[2] + 0.452], spin: [t * 1440, -31, 0] }),
    { smooth: true },
  ),
  ...puffs(
    'cloud',
    [-0.517, 0.028, -0.283],
    0.046,
    period,
    0.962,
    [-1.258, 0.307, -0.466],
    [0.137, 0.361],
    swell('#fdfaff', '#7189c1', 0.779),
    paint(sprite('smoke_wisp'), 0, 1.359),
    { sheet, rate: 25, noise: 0.178 },
  ),
  ...[-1, 1].flatMap((s, i) =>
    motePath(
      'wake_' + i,
      period,
      38,
      (a, u) => [-0.713 - 0.998 * u, 0.176 + 0.216 * Math.sin(2 * a) + s * 0.133, -0.374 - 0.581 * u],
      fade('#effeff', '#c9d5ed'),
      0.121,
      0.222,
      'sky_sparkle',
      0.118,
    ),
  ),
];
export default defineEffect({
  id: 'environment_loop/mail_plane',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
