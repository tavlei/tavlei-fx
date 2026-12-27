// A stag rises from a ring of amber leaves. Two bright threads climb into branching antlers and flare at the tine tips.
import { thread, nib, inscription } from '../../../spec/src/channel';
import { companion, calling } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  drift,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const ink = '#f08227',
  fire = '#fff3b8';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'scribe_circle', 2.913, 0.663),

  ...ring(12, (a, i) =>
    thread('branch_' + i, radial(a, 1.281, 0.143), [0.047, 0.573, -0.123], 0.051, 0.537, light, {
      rise: 0.482,
      time: 0.034 * i,
      count: 3,
      spread: 0.044,
    }),
  ),
  ...companion('stag', 'hart', (u, a) => ({
    p: [0.074 * Math.sin(a), 0.017 + 0.135 * Math.max(0, Math.sin(1.442 * a)), -0.216 + 0.416 * u],
    rot: [0, -28 + 22 * Math.sin(0.539 * a), 0],
    size: 1.053,
  })),
  ...ring(2, (_, i) => {
    const s = i ? 1 : -1;
    return [
      ...inscription(
        'tine_' + i,
        [
          [0, 1.13, 0.139],
          [s * 0.401, 1.729, 0.249],
          [s * 0.686, 1.921, 0.158],
          [s * 0.961, 2.373, 0.119],
        ],
        0.033,
        0.341,
        0.578,
        light,
        { phase: 'release', time: 0.466 },
      ),
      ...nib('crown_' + i, [s * 0.745, 2.133, 0.069], 0.623, 0.668, swell(fire, ink), {
        phase: 'release',
        time: 0.828,
        texture: sprite('sky_sparkle'),
      }),
    ];
  }),
  ...at(
    [0, 0.199, 0],
    part({
      id: 'leaves',
      phase: 'release',
      count: 41,
      shape: circle(1.12),
      lifetime: [0.771, 1.534],
      size: [0.079, 0.184],
      rotation: [-173, 152],
      velocity: [0, 1.165, 0.036],
      gravity: 0.623,
      noise: drift(0.225),
      color: swell('#fee281', '#ee530c'),
      render: paint(sprite('leaf_torn'), 2, 1.371),
    }),
  ),
];
export default defineEffect({
  id: 'summon/dawn_stag',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.589,
  phases: phases(['anticipation', 0.663], ['release', 2.046], ['dissipation', 2.589]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
