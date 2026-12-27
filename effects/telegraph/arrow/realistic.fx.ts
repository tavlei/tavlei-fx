// The push direction is legible before the countdown starts. A streak follows the moving front and splits at the tip.
import { thread, bindPoint } from '../../../spec/src/channel';
import { warning, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, glow, phases, part, at, colors } from '../../../spec/src/layers';
const delay = 1.533;
const emitters: Emitter[] = [
  ...bindPoint('target', [
    ...warning('sign_arrow', 3.337, delay),
    ...at(
      [-1.427, 0.087, 0],
      part({
        id: 'pilot',
        phase: 'telegraph',
        size: 0.646,
        lifetime: delay - 0.063,
        color: swell('#ffeac1', '#ffe293'),
        velocity: [2.911 / (delay - 0.064), 0, 0],
        render: glow(1.542, 4, sprite('spring_glint')),
      }),
    ),
    ...[-1, 1].flatMap((s, i) =>
      thread(
        'branch_' + i,
        [1.404, 0.071, 0],
        [0.261, 0.276, 1.02 * s],
        0.096,
        0.312,
        fade('#fff5c5', '#ff572c'),
        { phase: 'impact', spread: 0.084, count: 5, rise: 0.082, stretch: 0.099 },
      ),
    ),
    ...targetSpark('blast', [1.209, 0.085, 0], 21, 0.169, 0.843, 0.559, fade('#fff1b2', '#da4733')),
  ]),
];
export default defineEffect({
  id: 'telegraph/arrow',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.345,
  phases: phases(['telegraph', 1.533], ['impact', 1.821], ['dissipation', 2.345]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
