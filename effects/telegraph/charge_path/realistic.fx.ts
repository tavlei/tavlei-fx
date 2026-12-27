// Three ranks of amber chevrons sweep along the charge lane. At the last beat a shock front runs the length of the path.
import { warning, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, solid, streak, phases, part, at, stroke, colors } from '../../../spec/src/layers';
const delay = 1.666;
const emitters: Emitter[] = [
  ...warning('sign_lane', 3.262, delay, 0, 2),
  ...[-1, 1].flatMap((s, i) =>
    stroke(
      'rail_' + i,
      'telegraph',
      [-1.42, 0.017, s * 0.577],
      [1.42, 0.017, s * 0.577],
      0.041,
      delay - 0.071,
      solid('#ffac6c'),
      { texture: 'disc', order: 1 },
    ),
  ),
  ...at(
    [-1.361, 0.127, 0],
    part({
      id: 'blast',
      phase: 'impact',
      lifetime: 0.374,
      size: 0.127,
      count: 19,
      velocity: [6.942, 0, 0],
      shape: sphere(0.351),
      color: fade('#ffec9a', '#ff501b'),
      render: { ...streak(0.074, 3, 1.353), blend: 'additive' },
    }),
  ),
  ...targetSpark('hit', [1.256, 0.148, 0], 17, 0.231, 0.664, 0.467, fade('#ffffaa', '#ec461d'), 0.218),
];
export default defineEffect({
  id: 'telegraph/charge_path',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.478,
  phases: phases(['telegraph', 1.666], ['impact', 1.954], ['dissipation', 2.478]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
