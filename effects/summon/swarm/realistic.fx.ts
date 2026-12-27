// A cloud of gold beetles descends into a moving knot. Pin lights trail the stragglers.
import { descent } from '../../../spec/src/skyfall';
import { thread, inks, haze } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { figure, dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, gradient, fade, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const wings = fade('#fff2b2', '#b1b339'),
  body = gradient([0, '#ffdb8f', 0.994], [0.76, '#faab47', 1], [1, '#b08f40', 0]);
const emitters: Emitter[] = [
  ...dais(2.287, 2.493, fade('#749e3b', '#446a3e', 0.855), 'gate_silt'),
  ...haze('hive', [0, 1.094, -0.187], 2.571, 2.397, { tint: '#2f4725', time: 0.298 }),
  ...ring(8, (a, i) => {
    const p = radial(a, 1.461, 1.072 + 0.751 * Math.cos(a * 3)),
      end = radial(a + 1.574, 0.541, 1.052 + 0.427 * Math.sin(a * 2.841));
    const t = 0.114 * i;
    return [
      ...at(
        p,
        part({
          id: 'bug_' + i,
          phase: 'anticipation',
          count: 4,
          size: [0.114, 0.222],
          rotation3d: [[-15, 12], i * 53, [-21, 21]],
          lifetime: 1.09,
          shape: sphere(0.126),
          velocity: descent(p, end, 1.09, 0.373),
          gravity: 0.373,
          noise: drift(0.219, 4.8),
          color: body,
          render: figure('lantern_bug', 1, 1.388),
        }),
        t,
      ),
      ...thread('tail_' + i, p, end, 0.029, 1.04, wings, {
        time: t,
        stretch: 0.056,
        spread: 0.161,
        count: 8,
        wander: 0.416,
        rise: 0.095,
      }),
    ];
  }),
  ...at(
    [0, 0.914, 0],
    part({
      id: 'cluster',
      phase: 'release',
      count: 41,
      velocity: [0, 0.779, 0],
      speed: [0.033, 0.312],
      noise: drift(0.521, 3.819),
      shape: sphere(0.62),
      color: body,
      size: [0.073, 0.221],
      rotation3d: [20, [0, 337], [-51, 56]],
      lifetime: [0.714, 1.431],
      render: figure('lantern_bug', 2, 1.341),
    }),
  ),
  ...foil('wings', 'release', [0, 1.011, 0.062], 0.773, 0.144, 1.283, 43, wings),
];
export default defineEffect({
  id: 'summon/swarm',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 82,
  duration: 2.859,
  phases: phases(['anticipation', 1.233], ['release', 1.811], ['dissipation', 2.859]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: inks(emitters, {
      support: fade('#787b38', '#537120', 0.859),
      bug: fade('#c1f470', '#5b9927'),
      tail: fade('#c2ff3c', '#449215'),
      cluster: fade('#affa4b', '#638f37'),
      wings: fade('#d2ff62', '#549f20'),
    }),
  }),
  emitters,
});
