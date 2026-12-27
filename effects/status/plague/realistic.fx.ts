// A cloud of insects circles an infected wound at three different speeds. On each tick the spores shed a fresh bloom of drifting dust.
import { mantle } from '../../../spec/src/remedies';
import { eject, flies, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  skin('shadow', period, 2.031, pulseTone('#322340', '#5b5b28', 0.774, 0.98)),
  ...flies(5, period),
  ...mantle(
    'miasma',
    13,
    1.375,
    1.652,
    0.315,
    [0, 0.274, 0],
    swell('#7b9133', '#6a7a39', 0.738),
    paint(sprite('smoke_billow'), -2, 1.225),
    { sheet, turn: 158, curl: 0.287 },
  ),
  ...mantle(
    'spore',
    28,
    0.967,
    0.183,
    0.739,
    [0, 0.217, 0.042],
    swell('#dcda3d', '#a6c444', 0.82),
    paint(sprite('spring_bud'), 2, 1.096),
    { scatter: 0.12, curl: 0.134 },
  ),
  ...mantle('grain', 27, 1.05, 0.076, 0.812, [0, 0.093, 0], swell('#f1ff71', '#a9d84f'), glow(1.238, 3), {
    curl: 0.23,
  }),
  eject(
    'spread',
    0.127,
    68,
    0.773,
    0.137,
    1.571,
    [0, 0.351, 0.073],
    0.49,
    fade('#f1fa67', '#84bd37'),
    paint(sprite('spring_sheen'), 4, 1.476),
    { curl: 0.26 },
  ),
  eject(
    'breath',
    0.15,
    11,
    0.856,
    1.237,
    1.033,
    [0, 0.087, 0],
    0.054,
    swell('#c9dd6c', '#67652b'),
    paint(sprite('smoke_billow'), 3, 1.173),
    { sheet, spin: 169, curl: 0.136 },
  ),
];
export default defineEffect({
  id: 'status/plague',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.961]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
