// Fourteen engraved marks swing inward and lock around the player. The final mark lights a seal at the centre.
import { descent } from '../../../spec/src/skyfall';
import { nib, haze } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  chips,
  gradient,
  fade,
  swell,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const burn = fade('#f9ebc5', '#fda749'),
  blue = swell('#73b9f7', '#5a52bc');
const emitters: Emitter[] = [
  ...ring(14, (a, i) => {
    const end = radial(a, 0.943, 1.057 + 0.103 * Math.sin(a * 2)),
      start = radial(a - 0.69, 1.54, 0.274);
    const offset = 0.0338 * i;
    return [
      ...at(
        start,
        part({
          id: 'swing_' + i,
          phase: 'anticipation',
          size: 0.372,
          textureSheet: chips,
          lifetime: 0.598,
          velocity: descent(start, end, 0.598, 1.887),
          gravity: 1.887,
          color: swell('#df9a32', '#ffe186'),
          render: paint(sprite('scribe_type'), 2, 1.491),
        }),
        offset,
      ),
      ...at(
        end,
        part({
          id: 'mark_' + i,
          phase: 'anticipation',
          size: 0.413,
          textureSheet: { ...chips!, startFrame: i },
          lifetime: 1.031 - offset * 0.41,
          color: burn,
          render: paint(sprite('scribe_type'), 2, 1.572),
        }),
        offset + 0.589,
      ),
    ];
  }),
  part({
    id: 'dial',
    phase: 'anticipation',
    size: 3.066,
    lifetime: 2.319,
    color: gradient([0, '#3383bd', 0.14], [0.41, '#5da8dd', 1], [0.571, '#8fcbff', 1], [1, '#5c49ba', 0]),
    render: flat(sprite('scribe_circle'), -1, 1.488),
  }),
  ...haze('vault', [0, 1.071, 0], 2.868, 1.811, { time: 0.446, tint: '#223652', gain: 0.822 }),
  ...nib('seal', [0, 1.071, 0.163], 2.054, 0.968, blue, { phase: 'release', texture: sprite('scribe_circle') }),
  ...nib('core', [0, 1.071, 0.183], 1.918, 0.431, burn, { phase: 'release' }),
  ...foil('stars', 'release', [0, 1.173, 0], 1.016, 0.198, 1.173, 39, burn, 0.066),
];
export default defineEffect({
  id: 'level_up/skill_unlock',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.504,
  phases: phases(['anticipation', 1.15], ['release', 1.64], ['dissipation', 2.504]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
