// Three small chevrons climb in sequence. Green sparks trace the path for a moment before disappearing.
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { reward, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, fade, phases, part, at, ring, colors } from '../../../spec/src/layers';
const bud = fade('#e0ff96', '#2bcb85');
const emitters: Emitter[] = [
  ...ring(3, (a, i) =>
    at(
      [0, 0.317, 0.021],
      part({
        id: 'arrow_' + i,
        phase: 'anticipation',
        size: 0.546 + 0.099 * i,
        lifetime: 0.971,
        velocity: [0, 1.857, 0],
        gravity: 0.23,
        color: gradient([0, '#a2fc4d', 0.16], [0.226, '#eaffaa', 1], [0.729, '#ceec77', 1], [1, '#87a8a6', 0]),
        render: reward('arrowhead', 2, 1.46),
      }),
      i * 0.216,
    ),
  ),
  ...haze('shadow', [0, 1.093, -0.053], 1.58, 1.194, { tint: '#154443', time: 0.152 }),
  ...[-1, 1].flatMap((s, i) =>
    thread('rise_' + i, [s * 0.314, 0.273, 0], [s * 0.384, 1.794, 0], 0.031, 0.817, bud, {
      time: 0.189 * i,
      count: 17,
      spread: 0.128,
      stretch: 0.096,
    }),
  ),
  ...nib('glint', [0, 1.686, 0], 1.36, 0.493, bud, { phase: 'release' }),
  ...foil('flash', 'release', [0.01, 1.476, 0], 0.414, 0.143, 0.678, 21, bud),
];
export default defineEffect({
  id: 'level_up/stat_up',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 80,
  duration: 1.664,
  phases: phases(['anticipation', 0.673], ['release', 1.109], ['dissipation', 1.664]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    neutral: inks(emitters, {
      rise: fade('#fff1ad', '#ffad43'),
      glint: fade('#ffffcb', '#ef9124'),
      flash: fade('#fffcda', '#eca151'),
    }),
  }),
  emitters,
});
