// A fault line opens through a forged plate. Fine metal slivers constantly shed from the exposed seam. On a blow heavier pieces shear away.
import { mantle } from '../../../spec/src/remedies';
import { suit, answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  chips,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  suit('riven_plate', period, 1.739, [8, -7, -9]),
  skin('halo', period, 2.041, pulseTone('#443946', '#8d632e', 0.688, 0.923)),
  ...at(
    [0, 0, 0.26],
    part({
      id: 'gash',
      phase: 'loop',
      lifetime: period,
      size: 1.756,
      color: pulseTone('#da6218', '#ffdc76', 0.318, 0.942),
      render: glow(1.825, 3, sprite('condition_crack')),
    }),
  ),
  ...mantle(
    'chips',
    17,
    0.917,
    0.161,
    0.459,
    [0.08, -0.227, 0.095],
    fade('#d5c5b5', '#555668'),
    paint(sprite('facet_chips'), 4),
    { gravity: 1.568, scatter: 0.227, sheet: chips },
  ),
  ...mantle('sparks', 14, 0.491, 0.064, 0.352, [0, -0.516, 0.151], swell('#ffee8d', '#fb6a1c'), glow(1.464, 5), {
    gravity: 1.697,
  }),
  ...answer('tear', [0, 0.044, 0.323], 1.797, 0.382, '#ffdf8d', '#d8570b', 'pit_star', 0.029, -36),
  eject(
    'spall',
    0.372,
    21,
    0.841,
    0.324,
    1.311,
    [0, 0.556, 0.137],
    2.796,
    fade('#decfb6', '#525162'),
    paint(sprite('spall_chips'), 5),
    { sheet: chips },
  ),
  eject('glint', 0.16, 22, 0.561, 0.09, 1.886, [0, 0.211, 0.12], 1.613, fade('#ffffd7', '#ffc55d'), {
    ...streak(0.119, 5),
    blend: 'additive',
  }),
];
export default defineEffect({
  id: 'status/armor_break',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.85]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
