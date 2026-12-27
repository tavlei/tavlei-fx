// Two rippling layers bend the scene in different directions. The cooler centre remains readable as the air at the edges heats up.
import { pulseTone } from '../../../spec/src/conditions';
import { lens } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 3.817;
const emitters: Emitter[] = [
  lens('warm', 'lens_heat', period, pulseTone('#ac4b1c', '#d8782b', 0.588, 0.782), 0, {
    turns: 2,
    material: 'mist',
  }),
  lens('rise', 'lens_heat', period, pulseTone('#ffe795', '#e05813', 0.172, 0.398), 2, {
    turns: 1,
    start: 9,
    material: 'mist',
    size: 4.021,
  }),
  lens('bent', 'lens_heat', period, solid('#fffaed', 0.777), 3, {
    turns: 2,
    start: 4,
    material: 'warp',
    gain: 1.011,
  }),
  lens('corner', 'lens_pulse', period, pulseTone('#641e1d', '#955123', 0.417, 0.613), -1),
];
export default defineEffect({
  id: 'screen/heat_distortion',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 3.817,
  phases: phases(['loop', 3.817]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  materials: {
    mist: { nodes: [{ node: 'flipbook', blend: true }] },
    warp: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'refraction', source: 'noise', scale: 4.7, scroll: [0.079, 0.913], strength: 0.041 },
      ],
    },
  },
});
