// A raised star badge locks into place as a pair of metal chevrons rise below it.
import { inks, nib, haze } from '../../../spec/src/channel';
import { reward, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sprite,
  gradient,
  fade,
  swell,
  paint,
  flat,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const top: Vec3 = [0, 1.701, 0.019],
  blaze = fade('#ffe39a', '#ff6925');
const emitters: Emitter[] = [
  part({
    id: 'ground',
    phase: 'anticipation',
    size: 2.135,
    lifetime: 1.826,
    color: swell('#ffbb4b', '#d95e1f'),
    render: flat(sprite('scribe_circle'), -2, 1.54),
  }),
  ...haze('smoulder', top, 2.966, 2.17, { tint: '#382c45', time: 0.076, gain: 0.896 }),
  ...at(
    [0, 0.64, 0.062],
    part({
      id: 'insignia',
      phase: 'anticipation',
      lifetime: 2.049,
      velocity: [0, 2.381, 0],
      gravity: 2.519,
      size: 1.103,
      rotation3d: [0, -9, 0],
      sizeOverLifetime: [
        [0, 0.228],
        [0.211, 0.95],
        [0.389, 1.07],
        [0.761, 0.93],
        [1, 0.65],
      ],
      color: gradient([0, '#fcc6a4', 0], [0.07, '#fff5e4', 1], [0.804, '#fff8ea', 1], [1, '#975b33', 0]),
      render: reward('rank_badge', 2, 1.23),
    }),
  ),
  ...ring(2, (a, i) =>
    at(
      [0, 0.135, 0.354],
      part({
        id: 'rank_' + i,
        phase: 'release',
        size: 0.759,
        lifetime: 1.27,
        velocity: [0, 1.126, 0],
        gravity: 1.032,
        color: gradient([0, '#fffbea', 0.22], [0.164, '#fffdea', 1], [0.74, '#ffd184', 1], [1, '#d87621', 0]),
        render: reward('arrowhead', 3),
      }),
      i * 0.387,
    ),
  ),
  ...at(
    [0, 1.695, -0.034],
    part({
      id: 'rim',
      phase: 'release',
      size: 2.788,
      lifetime: 1.163,
      color: fade('#694125', '#564455', 0.91),
      render: paint(sprite('scribe_circle'), -1),
    }),
  ),
  ...nib('hoop', top, 2.546, 1.147, blaze, { phase: 'release', texture: sprite('scribe_circle') }),
  ...nib('badge', top, 2.147, 0.453, blaze, { phase: 'release', time: 0.37 }),
  ...foil('rain', 'release', [0, 1.147, 0], 1.222, 0.181, 1.513, 49, blaze, 0.17),
];
export default defineEffect({
  id: 'level_up/rank_up',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.37,
  phases: phases(['anticipation', 0.423], ['release', 1.375], ['dissipation', 2.37]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      ground: swell('#edb96a', '#de8551'),
      hoop: fade('#fff1b9', '#e2ae87'),
      badge: fade('#ffffdb', '#fde4a4'),
      rain: fade('#f9f2cb', '#d8935e'),
    }),
  }),
  emitters,
});
