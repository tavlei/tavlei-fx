// A pearl carp vaults from one pool to the next. The body turns nose down at the crest and bronze droplets follow its tail into the water.
import { thread } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { companion, calling, shore } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#2694ed',
  fire = '#ffe0af';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_current', 2.636, 0.498),

  ...shore('lift', [-0.651, 0.047, 0], light, 0.016),
  ...companion('carp', 'koi_spirit', (u, a) => ({
    p: [-0.943 + 1.882 * u, 0.063 + 1.484 * Math.sin(0.5 * a), 0.271 * Math.sin(a)],
    rot: [
      -90,
      90 - (Math.atan2(1.484 * Math.PI * Math.cos(0.5 * a), 1.882) * 180) / Math.PI,
      90 + 12 * Math.sin(2 * a),
    ],
    size: 0.824,
  })),
  ...ring(17, (a, i) =>
    thread(
      'drops_' + i,
      [-0.969, 0.111, 0.188],
      [1.129, 0.086, 0.109 + 0.629 * Math.cos(a)],
      0.063,
      0.966,
      light,
      {
        phase: 'release',
        time: 0.013 + 0.039 * i,
        rise: 0.489 + (0.661 * (i % 4)) / 3,
        stretch: 0.099,
        count: 3,
        spread: 0.083,
      },
    ),
  ),
  ...shore('splash', [0.931, 0.068, 0.086], light, 1.057),
  ...shimmer(
    'gold',
    'release',
    [0.019, 1.359, 0.173],
    0.43,
    33,
    1.119,
    0.248,
    swell('#ffe8b2', '#ff9c17'),
    0.717,
    0.065,
    'sky_sparkle',
  ),
];
export default defineEffect({
  id: 'summon/pearl_koi',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.424,
  phases: phases(['anticipation', 0.498], ['release', 1.881], ['dissipation', 2.424]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
