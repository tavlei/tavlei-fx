// The creeping rim is thin overhead and denser below. Little globules swell along the margins and dissolve into the green vapour.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { lens } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, paint, phases, ring, colors } from '../../../spec/src/layers';
const period = 3.479;
const emitters: Emitter[] = [
  lens('sick', 'lens_toxin', period, pulseTone('#729530', '#b2bc39', 0.839, 0.922), 1, {
    turns: 1,
    material: 'cloud',
  }),
  lens('dark', 'lens_toxin', period, pulseTone('#2b3b19', '#405f25', 0.827, 0.976), -1, {
    turns: 1,
    start: 5,
    material: 'cloud',
    size: 4.262,
  }),
  lens('shift', 'lens_toxin', period, solid('#d5eb96', 0.678), 3, { turns: 1, start: 13, material: 'sour' }),
  ...ring(22, (a, i) =>
    puffs(
      'blister_' + i,
      [1.472 * Math.cos(a), 1.497 * Math.sin(a), 0],
      0.137,
      period,
      0.941,
      [0.054, 0.158, 0],
      [0.099, 0.266],
      swell('#eafa71', '#aca820'),
      paint(sprite('poison_bubble'), 2, 1.291),
      { rate: 2, start: 0.158 * i, noise: 0.052 },
    ),
  ),
];
export default defineEffect({
  id: 'screen/poison_haze',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 3.479,
  phases: phases(['loop', 3.479]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  materials: {
    cloud: { nodes: [{ node: 'flipbook', blend: true }] },
    sour: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'refraction', source: 'noise', strength: 0.021, scale: 3.527, scroll: [0.167, 0.288] },
      ],
    },
  },
});
