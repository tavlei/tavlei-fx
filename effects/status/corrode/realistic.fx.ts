// Corrosive foam bubbles where two streams of acid run down the skin. A strike ruptures the film and throws a fan of burning drops.
import { cycling } from '../../../spec/src/momentum';
import { mantle } from '../../../spec/src/remedies';
import { answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, streak, phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  skin('stain', period, 2.326, pulseTone('#394020', '#5e6724', 0.734, 0.971)),
  {
    ...skin('foam', period, 1.946, pulseTone('#68b528', '#eff035', 0.584, 0.889), 'condition_slag', 1),
    textureSheet: cycling(16 / period),
  },
  ...mantle(
    'froth',
    34,
    0.885,
    0.316,
    0.638,
    [0, 0.103, 0],
    swell('#dcf659', '#d8b735', 0.914),
    paint(sprite('poison_bubble'), 2, 1.51),
    { curl: 0.144, scatter: 0.087 },
  ),
  ...mantle(
    'drain',
    19,
    1.083,
    0.118,
    0.563,
    [0, -0.392, 0.073],
    fade('#b5ea43', '#729318'),
    streak(0.148, 3, 1.239),
    { curl: 0.051, scatter: 0.08, gravity: 0.725 },
  ),
  ...mantle(
    'acid',
    7,
    0.774,
    0.814,
    0.446,
    [0, 0.581, 0.014],
    swell('#bbe061', '#96bea3', 0.718),
    paint(sprite('smoke_wisp'), 0),
    { sheet, curl: 0.291 },
  ),
  eject(
    'hiss',
    0.26,
    14,
    0.786,
    0.981,
    0.618,
    [0, 0.65, 0],
    0.432,
    swell('#fcd589', '#bddb54', 0.757),
    paint(sprite('smoke_plume'), 3, 1.204),
    { sheet, curl: 0.194 },
  ),
  eject(
    'sputter',
    0.211,
    38,
    0.649,
    0.131,
    1.431,
    [0, 0.759, 0.127],
    2.536,
    fade('#eaff7a', '#78a118'),
    streak(0.083, 4, 1.519),
  ),
  ...answer('bright', [0.217, 0.194, 0.225], 1.452, 0.313, '#fcffb1', '#ccd830', 'spring_glint'),
];
export default defineEffect({
  id: 'status/corrode',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.85]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
