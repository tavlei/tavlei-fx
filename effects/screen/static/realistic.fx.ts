// Sparse blocks of cyan signal noise move across dark scan lines. There are no full-screen white flashes.
import { pulseTone } from '../../../spec/src/conditions';
import { lens } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, phases, stroke, colors } from '../../../spec/src/layers';
const period = 2.921;
const emitters: Emitter[] = [
  lens('lines', 'lens_static', period, solid('#75bed3', 0.949), 1, { turns: 2, material: 'blend' }),
  lens('ghost', 'lens_static', period, solid('#804899', 0.846), -1, {
    turns: 1,
    start: 7,
    material: 'blend',
    size: 4.114,
  }),
  lens('shade', 'lens_pulse', period, pulseTone('#34415a', '#283151', 0.458, 0.584), -3),
  ...Array.from({ length: 6 }, (_, i) => {
    const y = 1.537 - 3.061 * ((i * 3.731) % 1);
    return stroke(
      'scan_' + i,
      'loop',
      [-1.756, y, 0],
      [1.729, y, 0],
      0.033,
      0.331,
      swell('#9ae6f7', '#305991', 0.839),
      { time: (i * period) / 6, anchor: 'source', texture: sprite('pace_slip') },
    );
  }).flat(),
];
export default defineEffect({
  id: 'screen/static',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 2.921,
  phases: phases(['loop', 2.921]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  materials: { blend: { nodes: [{ node: 'flipbook', blend: true }] } },
});
