// A pair of counter-rotating halos wobbles around the field of view. Amber stars take turns flaring at the outside of each sweep.
import { nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { lens } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, phases, ring, colors } from '../../../spec/src/layers';
const period = 3.677;
const emitters: Emitter[] = [
  lens('veil', 'lens_turn', period, pulseTone('#4b396e', '#925faa', 0.719, 0.891), -1, {
    turns: 1,
    material: 'blend',
  }),
  lens('spin', 'lens_turn', period, pulseTone('#a399df', '#72bed8', 0.742, 0.814), 1, {
    turns: 1,
    start: 3,
    size: 4.018,
    material: 'blend',
  }),
  lens('wobble', 'lens_turn', period, solid('#dedff8', 0.681), 2, { turns: 1, start: 9, material: 'warp' }),
  ...ring(12, (a, i) =>
    nib(
      'star_' + i,
      [1.51 * Math.cos(a), 1.46 * Math.sin(a), 0.029],
      0.511 + 0.136 * Math.cos(7.07 * i),
      0.961,
      swell('#ffeab1', '#f5ad66'),
      { phase: 'loop', time: (i * period) / 12, texture: sprite('sky_sparkle') },
    ),
  ),
];
export default defineEffect({
  id: 'screen/dizzy',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 3.677,
  phases: phases(['loop', 3.677]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  materials: {
    blend: { nodes: [{ node: 'flipbook', blend: true }] },
    warp: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'refraction', source: 'noise', strength: 0.028, scale: 1.86, scroll: [0.281, 0.19] },
      ],
    },
  },
});
