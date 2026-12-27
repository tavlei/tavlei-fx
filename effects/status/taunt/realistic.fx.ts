// Two opposing marks flare above the wearer. A fresh provocation sends a hot pressure ring out from the chest.
import { mantle } from '../../../spec/src/remedies';
import { answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  fade,
  swell,
  solid,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 2.284;
const emitters: Emitter[] = [
  skin('scowl', period, 2.241, pulseTone('#482134', '#a32c24', 0.73, 0.896)),
  ...ring(2, (a, i) => {
    const x = i ? 0.407 : -0.332,
      y = i ? 0.419 : 0.853,
      size = i ? 1.039 : 0.835,
      spin = i ? 11 : -19;
    return [
      ...at(
        [x, y, -0.047],
        part({
          id: 'shadow_' + i,
          phase: 'loop',
          lifetime: period,
          size: size * 1.181,
          rotation: spin,
          color: solid('#48101d', 0.924),
          render: paint(sprite('scribe_halo'), -1),
        }),
      ),
      ...at(
        [x, y, 0],
        part({
          id: 'anger_' + i,
          phase: 'loop',
          lifetime: period,
          size,
          rotation: spin,
          color: pulseTone(i ? '#ff6139' : '#e8362e', '#ffe275', 0.923, 1),
          sizeOverLifetime: [
            [0, 0.836],
            [0.183, 1.132],
            [0.416, 0.838],
            [0.631, 1.079],
            [1, 0.836],
          ],
          render: paint(sprite('condition_crown'), 3, 1.53),
        }),
      ),
      ...answer('glare_' + i, [x, y, 0.107], size, 0.44, '#fffceb', '#ff2908', 'condition_crown', 0.076 * i, spin),
    ];
  }),
  ...mantle('tails', 17, 1.023, 0.133, 0.576, [0, 0.499, 0], swell('#fd4f1c', '#dc2f12'), streak(0.184, 1, 1.51), {
    curl: 0.175,
  }),
  part({
    id: 'wave',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.659,
    size: 2.793,
    sizeOverLifetime: [
      [0, 0.247],
      [0.457, 0.884],
      [1, 1.024],
    ],
    color: fade('#ffe2a2', '#e43212'),
    render: flat(sprite('optic_guard'), 1, 1.413),
  }),
  eject('flame', 0.287, 38, 0.59, 0.126, 1.792, [0, 0.456, 0], 1.562, fade('#ffe5cd', '#e73916'), {
    ...streak(0.127, 4),
    blend: 'additive',
  }),
];
export default defineEffect({
  id: 'status/taunt',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.284,
  phases: phases(['loop', 2.284], ['proc', 0.779]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
